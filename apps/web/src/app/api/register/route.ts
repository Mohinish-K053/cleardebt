
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TERMS_VERSION = "v1";
const WHATSAPP_VERSION = "v1";
const MAX_BODY_BYTES = 20_000;

const TERMS_TEXT =
    "I have read and agree to the Terms of Service and acknowledge the Privacy Policy. *";

const WHATSAPP_TEXT =
    "I expressly consent to Clear DebtWay contacting me on WhatsApp at the number provided for service-related communication and promotional/marketing messages. I understand that this consent is required for this registration flow. *";

type RegistrationBody = {
    fullName?: unknown;
    mobile?: unknown;
    email?: unknown;
    address?: unknown;
    sameWhatsApp?: unknown;
    whatsApp?: unknown;
    preferredLanguage?: unknown;
    employmentStatus?: unknown;
    employmentDetails?: unknown;
    creditCardDebt?: unknown;
    personalLoanDebt?: unknown;
    debtType?: unknown;
    issueDetails?: unknown;
    harassmentCalls?: unknown;
    severity?: unknown;
    harassmentDetails?: unknown;
    priority?: unknown;
    legalConsent?: unknown;
    whatsappConsent?: unknown;
    turnstileToken?: unknown;
    utm_source?: unknown;
    utm_medium?: unknown;
    utm_campaign?: unknown;
    utm_term?: unknown;
    utm_content?: unknown;
    gclid?: unknown;
    fbclid?: unknown;
    detectedLanguage?: unknown;
    idempotencyKey?: unknown;
};

function getHashSecret(): string | null {
    const secret = process.env.REGISTRATION_HASH_SECRET;
    return secret && secret.length >= 32 ? secret : null;
}

function hmacHex(secret: string, value: string): string {
    return createHmac("sha256", secret).update(value).digest("hex");
}

function isValidIdempotencyKey(value: unknown): value is string {
    return (
        typeof value === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            value,
        )
    );
}

function isText(value: unknown): value is string {
    return typeof value === "string";
}

function cleanText(value: unknown): string | null {
    if (!isText(value)) return null;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
}

function optionalText(
    value: unknown,
    maxLength: number,
): string | null {
    const text = cleanText(value);
    if (text === null) return null;
    return text.length <= maxLength ? text : null;
}

function isValidMobile(value: unknown): value is string {
    return isText(value) && /^[6-9]\d{9}$/.test(value.trim());
}

function isValidEmail(value: unknown): value is string {
    return (
        isText(value) &&
        value.trim().length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    );
}

function isAmount(value: unknown): value is number {
    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 1_000_000_000_000
    );
}

function getChannel(
    body: RegistrationBody,
    referrer: string | null,
): string {
    const source = cleanText(body.utm_source)?.toLowerCase();

    if (source === "google" || cleanText(body.gclid)) {
        return "google_ads";
    }

    if (
        source === "facebook" ||
        source === "instagram" ||
        cleanText(body.fbclid)
    ) {
        return "meta_ads";
    }

    if (source) {
        if (["organic", "search"].includes(source)) return "search";
        if (["social", "social_media"].includes(source)) return "social";
        if (["referral", "partner"].includes(source)) return "referral";
        return "referral";
    }

    if (referrer) {
        try {
            const referrerHost = new URL(referrer).hostname.toLowerCase();
            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
            const siteHost = siteUrl
                ? new URL(siteUrl).hostname.toLowerCase()
                : null;

            if (siteHost && referrerHost === siteHost) return "direct";
            if (/google\./.test(referrerHost)) return "google_ads";
            if (/facebook\.com|instagram\.com/.test(referrerHost)) {
                return "meta_ads";
            }

            return "referral";
        } catch {
            return "direct";
        }
    }

    return "direct";
}

/**
 * In production, trust the Cloudflare client-IP header only when
 * the request is actually behind Cloudflare. Configure the hosting
 * proxy before enabling any alternative production IP header.
 *
 * In local development, common development proxy headers are used.
 */
function getClientIp(request: Request): string | null {
    if (process.env.NODE_ENV === "production") {
        const cloudflareIp = request.headers
            .get("cf-connecting-ip")
            ?.trim();

        return cloudflareIp || null;
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");

    return forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || null;
}

async function verifyTurnstile(
    token: string,
    ip: string | null,
): Promise<boolean> {
    const secret = process.env.TURNSTILE_SECRET_KEY;

    if (!secret) {
        throw new Error("TURNSTILE_NOT_CONFIGURED");
    }

    const form = new URLSearchParams({
        secret,
        response: token,
    });

    if (ip) form.set("remoteip", ip);

    const response = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
            method: "POST",
            body: form,
            cache: "no-store",
            signal: AbortSignal.timeout(5000),
        },
    );

    if (!response.ok) return false;

    const result: {
        success?: boolean;
        hostname?: string;
    } = await response.json();

    if (!result.success || !result.hostname) return false;

    const configuredHosts = process.env.TURNSTILE_ALLOWED_HOSTNAMES;

    // Production must explicitly configure its allowed hostnames.
    // Local development defaults to localhost.
    const allowedHosts = configuredHosts
        ? new Set(
            configuredHosts
                .split(",")
                .map((host) => host.trim().toLowerCase())
                .filter(Boolean),
        )
        : process.env.NODE_ENV === "production"
            ? new Set<string>()
            : new Set(["localhost", "127.0.0.1"]);

    return allowedHosts.has(result.hostname.toLowerCase());
}

function createRateLimitWindow(
    now: number,
    durationMs: number,
): string {
    return new Date(
        Math.floor(now / durationMs) * durationMs,
    ).toISOString();
}

type RateLimitResult = {
    allowed: boolean;
    attempts: number;
};

type RegistrationRpcCaller = (
    functionName: string,
    args: Record<string, unknown>,
) => PromiseLike<{
    data: unknown;
    error: { code?: string; message?: string } | null;
}>;


async function consumeRateLimit(
    rpc: RegistrationRpcCaller,
    identifierHash: string,
    windowType: "ip_10m" | "email_1h",
    windowStart: string,
    limit: number,
): Promise<{ allowed: boolean; attempts: number } | null> {
    const { data, error } = await rpc(
        "consume_registration_rate_limit",
        {
            p_identifier_hash: identifierHash,
            p_window_type: windowType,
            p_window_start: windowStart,
            p_limit: limit,
        },
    );

    if (error) {
        console.error("Registration rate-limit check failed.", {
            code: error.code,
            windowType,
        });
        return null;
    }

    const result: unknown = data;
    const row = Array.isArray(result) ? result[0] : result;

    if (
        !row ||
        typeof row !== "object" ||
        !("allowed" in row) ||
        !("attempts" in row) ||
        typeof row.allowed !== "boolean" ||
        typeof row.attempts !== "number"
    ) {
        console.error("Registration rate-limit response was invalid.");
        return null;
    }

    return {
        allowed: row.allowed,
        attempts: row.attempts,
    };
}


export async function POST(request: Request) {
    try {
        const contentLength = Number(
            request.headers.get("content-length") ?? "0",
        );

        if (contentLength > MAX_BODY_BYTES) {
            return NextResponse.json(
                { error: "Request is too large." },
                { status: 413 },
            );
        }

        const contentType = request.headers.get("content-type") ?? "";

        if (!contentType.toLowerCase().includes("application/json")) {
            return NextResponse.json(
                { error: "Expected a JSON request." },
                { status: 400 },
            );
        }

        const rawBody = await request.text();

        if (
            new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES
        ) {
            return NextResponse.json(
                { error: "Request is too large." },
                { status: 413 },
            );
        }

        let body: RegistrationBody;

        try {
            body = JSON.parse(rawBody) as RegistrationBody;
        } catch {
            return NextResponse.json(
                { error: "Invalid request body." },
                { status: 400 },
            );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return NextResponse.json(
                { error: "Invalid request body." },
                { status: 400 },
            );
        }

        const fullName = cleanText(body.fullName);
        const mobile = cleanText(body.mobile);
        const email = cleanText(body.email)?.toLowerCase() ?? null;
        const address = cleanText(body.address);
        const preferredLanguage = cleanText(body.preferredLanguage);
        const employmentStatus = cleanText(body.employmentStatus);
        const debtType = cleanText(body.debtType);
        const issueDetails = cleanText(body.issueDetails);
        const harassmentCalls = cleanText(body.harassmentCalls);
        const severity = cleanText(body.severity);
        const priority = cleanText(body.priority);

        if (
            !fullName ||
            fullName.length > 120 ||
            !isValidMobile(mobile) ||
            !isValidEmail(email) ||
            !address ||
            address.length > 500 ||
            !["en", "hi", "mr"].includes(preferredLanguage ?? "") ||
            ![
                "salaried",
                "self-employed",
                "unemployed",
                "retired",
                "other",
            ].includes(employmentStatus ?? "") ||
            !["personal-loan", "credit-card", "both", "other"].includes(
                debtType ?? "",
            ) ||
            !issueDetails ||
            issueDetails.length > 3000 ||
            !["yes", "no", "sometimes"].includes(harassmentCalls ?? "") ||
            !["low", "medium", "high"].includes(severity ?? "") ||
            !["priority", "free"].includes(priority ?? "")
        ) {
            return NextResponse.json(
                {
                    error: "Please check the required fields and try again.",
                },
                { status: 400 },
            );
        }

        if (
            !isAmount(body.creditCardDebt) ||
            !isAmount(body.personalLoanDebt)
        ) {
            return NextResponse.json(
                { error: "Please enter valid debt amounts." },
                { status: 400 },
            );
        }

        const employmentDetails = optionalText(
            body.employmentDetails,
            200,
        );
        const harassmentDetails = optionalText(
            body.harassmentDetails,
            2000,
        );

        if (
            (body.employmentDetails != null &&
                body.employmentDetails !== "" &&
                employmentDetails === null) ||
            (body.harassmentDetails != null &&
                body.harassmentDetails !== "" &&
                harassmentDetails === null)
        ) {
            return NextResponse.json(
                { error: "One or more optional fields are too long." },
                { status: 400 },
            );
        }

        const sameWhatsApp = body.sameWhatsApp === true;
        const whatsApp = sameWhatsApp
            ? mobile
            : cleanText(body.whatsApp);

        if (!isValidMobile(whatsApp)) {
            return NextResponse.json(
                { error: "Please enter a valid WhatsApp number." },
                { status: 400 },
            );
        }

        if (
            body.legalConsent !== true ||
            body.whatsappConsent !== true
        ) {
            return NextResponse.json(
                { error: "Both required consent boxes must be checked." },
                { status: 400 },
            );
        }

        const token = cleanText(body.turnstileToken);

        if (!token || token.length > 2048) {
            return NextResponse.json(
                {
                    error: "Please complete the security check and try again.",
                },
                { status: 403 },
            );
        }

        const idempotencyKey = body.idempotencyKey;

        if (!isValidIdempotencyKey(idempotencyKey)) {
            return NextResponse.json(
                {
                    error:
                        "Invalid registration request. Please refresh and try again.",
                },
                { status: 400 },
            );
        }

        const hashSecret = getHashSecret();

        if (!hashSecret) {
            console.error(
                "Registration blocked: REGISTRATION_HASH_SECRET is not configured.",
            );
            return NextResponse.json(
                { error: "Registration is temporarily unavailable." },
                { status: 500 },
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !serviceRoleKey) {
            console.error(
                "Registration blocked: Supabase server configuration is missing.",
            );
            return NextResponse.json(
                { error: "Registration is temporarily unavailable." },
                { status: 500 },
            );
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });

        // Shared email rate limit: 3 attempts per hour.
        const now = Date.now();
        const emailWindowStart = createRateLimitWindow(
            now,
            60 * 60 * 1000,
        );
        const emailHash = hmacHex(hashSecret, `email:${email}`);

        const emailLimit = await consumeRateLimit(
            supabase.rpc.bind(supabase) as unknown as RegistrationRpcCaller,
            emailHash,
            "email_1h",
            emailWindowStart,
            3,
        );

        if (!emailLimit) {
            return NextResponse.json(
                {
                    error:
                        "Registration is temporarily unavailable. Please try again.",
                },
                { status: 503 },
            );
        }

        if (!emailLimit.allowed) {
            return NextResponse.json(
                {
                    error:
                        "Too many registration attempts for this email. Please try again later.",
                },
                {
                    status: 429,
                    headers: { "Retry-After": "3600" },
                },
            );
        }

        // Shared IP rate limit: 5 attempts per 10 minutes when a
        // trustworthy client IP is available.
        const ip = getClientIp(request);

        if (ip) {
            const ipWindowStart = createRateLimitWindow(
                now,
                10 * 60 * 1000,
            );
            const ipHash = hmacHex(hashSecret, `ip:${ip}`);

            const ipLimit = await consumeRateLimit(
                supabase.rpc.bind(supabase) as unknown as RegistrationRpcCaller,
                ipHash,
                "ip_10m",
                ipWindowStart,
                5,
            );

            if (!ipLimit) {
                return NextResponse.json(
                    {
                        error:
                            "Registration is temporarily unavailable. Please try again.",
                    },
                    { status: 503 },
                );
            }

            if (!ipLimit.allowed) {
                return NextResponse.json(
                    {
                        error:
                            "Too many registration attempts. Please try again in a few minutes.",
                    },
                    {
                        status: 429,
                        headers: { "Retry-After": "600" },
                    },
                );
            }
        }

        // Verify Turnstile after rate limiting.
        let turnstileValid = false;

        try {
            turnstileValid = await verifyTurnstile(token, ip);
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "TURNSTILE_NOT_CONFIGURED"
            ) {
                console.error(
                    "Registration blocked: Turnstile secret is not configured.",
                );
                return NextResponse.json(
                    { error: "Registration is temporarily unavailable." },
                    { status: 500 },
                );
            }

            console.error("Turnstile verification service unavailable.");
            return NextResponse.json(
                {
                    error:
                        "Security verification is temporarily unavailable. Please try again.",
                },
                { status: 503 },
            );
        }

        if (!turnstileValid) {
            return NextResponse.json(
                {
                    error: "Security verification failed. Please try again.",
                },
                { status: 403 },
            );
        }

        const requestUrl = new URL(request.url);
        const referrerHeader = request.headers.get("referer");
        let safeReferrer: string | null = null;

        if (referrerHeader && referrerHeader.length <= 2000) {
            try {
                const parsedReferrer = new URL(referrerHeader);

                if (
                    parsedReferrer.protocol === "https:" ||
                    parsedReferrer.protocol === "http:"
                ) {
                    safeReferrer = parsedReferrer.toString();
                }
            } catch {
                safeReferrer = null;
            }
        }

        const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
        const landingPage = new URL(
            "/register",
            configuredSiteUrl || requestUrl.origin,
        ).toString();

        const userAgent = request.headers.get("user-agent") ?? "";
        const deviceType =
            userAgent.length > 100 ? userAgent.slice(0, 100) : userAgent;

        // Keep these names aligned with the SQL RPC signature.
        const rpcArgs = {
            p_full_name: fullName,
            p_mobile: mobile,
            p_email: email,
            p_address: address,
            p_whatsapp_number: whatsApp,
            p_preferred_language: preferredLanguage,
            p_employment_status: employmentStatus,
            p_employment_details: employmentDetails,
            p_credit_card_debt_amount: body.creditCardDebt,
            p_personal_loan_amount: body.personalLoanDebt,
            p_debt_type: debtType,
            p_issue_details: issueDetails,
            p_collection_call_frequency: harassmentCalls,
            p_concern_severity: severity,
            p_collection_call_details: harassmentDetails,
            p_priority_choice: priority,
            p_utm_source: optionalText(body.utm_source, 500),
            p_utm_medium: optionalText(body.utm_medium, 500),
            p_utm_campaign: optionalText(body.utm_campaign, 500),
            p_utm_term: optionalText(body.utm_term, 500),
            p_utm_content: optionalText(body.utm_content, 500),
            p_gclid: optionalText(body.gclid, 1000),
            p_fbclid: optionalText(body.fbclid, 1000),
            p_referrer_url: safeReferrer,
            p_landing_page: landingPage,
            p_device_type: deviceType,
            p_detected_language: optionalText(body.detectedLanguage, 2),
            p_channel: getChannel(body, safeReferrer),
            p_terms_wording_version: TERMS_VERSION,
            p_terms_wording_text: TERMS_TEXT,
            p_whatsapp_wording_version: WHATSAPP_VERSION,
            p_whatsapp_wording_text: WHATSAPP_TEXT,
        };

        // Fingerprint only the canonical validated registration payload.
        // The Turnstile token and idempotency key are deliberately excluded.
        const payloadFingerprint = hmacHex(
            hashSecret,
            JSON.stringify(rpcArgs),
        );

        const { data, error } = await supabase.rpc(
            "register_lead_idempotent",
            {
                p_idempotency_key: idempotencyKey,
                p_payload_fingerprint: payloadFingerprint,
                ...rpcArgs,
            },
        );

        if (error) {
            // SQLSTATE 40001 is used when an identical key is still processing.
            if (error.code === "40001") {
                return NextResponse.json(
                    {
                        error:
                            "Your registration is being processed. Please try again shortly.",
                    },
                    {
                        status: 503,
                        headers: { "Retry-After": "2" },
                    },
                );
            }

            console.error("Registration database operation failed.", {
                code: error.code,
            });

            return NextResponse.json(
                {
                    error:
                        "We could not complete your registration. Please try again.",
                },
                { status: 500 },
            );
        }

        if (
            !data ||
            typeof data !== "object" ||
            !("status" in data) ||
            !("body" in data)
        ) {
            console.error("Registration RPC returned an invalid response.");

            return NextResponse.json(
                {
                    error:
                        "We could not complete your registration. Please try again.",
                },
                { status: 500 },
            );
        }

        const rpcResponse = data as {
            status: unknown;
            body: unknown;
        };

        if (
            typeof rpcResponse.status !== "number" ||
            !Number.isInteger(rpcResponse.status) ||
            rpcResponse.status < 200 ||
            rpcResponse.status > 599 ||
            !rpcResponse.body ||
            typeof rpcResponse.body !== "object" ||
            Array.isArray(rpcResponse.body)
        ) {
            console.error("Registration RPC response shape was invalid.");

            return NextResponse.json(
                {
                    error:
                        "We could not complete your registration. Please try again.",
                },
                { status: 500 },
            );
        }

        return NextResponse.json(rpcResponse.body, {
            status: rpcResponse.status,
        });
    } catch {
        console.error("Unexpected registration API error.");

        return NextResponse.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 },
        );
    }
}
