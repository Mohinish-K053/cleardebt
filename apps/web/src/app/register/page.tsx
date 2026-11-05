
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import Link from "next/link";
import Image from "next/image";
import { BRAND_NAME } from "@cleardebt/shared";

type PriorityOption = "priority" | "free";

type TurnstileWidgetApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      theme?: "light" | "dark" | "auto";
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileWidgetApi;
  }
}

type ApiResponse = {
  error?: string;
  message?: string;
  leadId?: string;
  id?: string;
};

export default function RegisterPage() {
  const [sameWhatsApp, setSameWhatsApp] = useState(true);
  const [mobile, setMobile] = useState("");
  const [whatsApp, setWhatsApp] = useState("");
  const [priority, setPriority] = useState<PriorityOption>("priority");
  const [status, setStatus] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTurnstileReady, setIsTurnstileReady] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);

  const idempotencyRef = useRef<{
  fingerprint: string;
  key: string;
} | null>(null);

  useEffect(() => {
    if (
      !isTurnstileReady ||
      !turnstileContainerRef.current ||
      !window.turnstile ||
      turnstileWidgetIdRef.current
    ) {
      return;
    }

    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

    if (!siteKey) {
      setStatus(
        "The security check is not configured. Please contact support.",
      );
      return;
    }

    turnstileWidgetIdRef.current = window.turnstile.render(
      turnstileContainerRef.current,
      {
        sitekey: siteKey,
        theme: "light",
        callback: (token) => {
          setTurnstileToken(token);
          setStatus("");
        },
        "expired-callback": () => {
          setTurnstileToken("");
          setStatus("The security check expired. Please complete it again.");
        },
        "error-callback": () => {
          setTurnstileToken("");
          setStatus(
            "The security check could not be completed. Please try again.",
          );
        },
      },
    );

    return () => {
      const widgetId = turnstileWidgetIdRef.current;

      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [isTurnstileReady]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || isSuccess) return;

    if (!turnstileToken) {
      setStatus("Please complete the security check before submitting.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setStatus("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const query = new URLSearchParams(window.location.search);

    const text = (key: string) => {
      const value = formData.get(key);
      return typeof value === "string" ? value.trim() : "";
    };

    const numberValue = (key: string) => {
      const value = text(key);
      return value === "" ? null : Number(value);
    };

    const preferredLanguage = text("preferredLanguage");
    const browserLanguage = navigator.language.toLowerCase();
    const detectedLanguage = browserLanguage.startsWith("mr")
      ? "mr"
      : browserLanguage.startsWith("hi")
        ? "hi"
        : browserLanguage.startsWith("en")
          ? "en"
          : preferredLanguage;

    const payload = {
      fullName: text("fullName"),
      mobile: mobile.trim(),
      email: text("email"),
      address: text("address"),
      sameWhatsApp,
      whatsApp: sameWhatsApp ? mobile.trim() : whatsApp.trim(),
      preferredLanguage,
      employmentStatus: text("employmentStatus"),
      employmentDetails: text("employmentDetails"),
      creditCardDebt: numberValue("creditCardDebt"),
      personalLoanDebt: numberValue("personalLoanDebt"),
      debtType: text("debtType"),
      issueDetails: text("issueDetails"),
      harassmentCalls: text("harassmentCalls"),
      severity: text("severity"),
      harassmentDetails: text("harassmentDetails"),
      priority,
      legalConsent: formData.get("legalConsent") === "on",
      whatsappConsent: formData.get("whatsappConsent") === "on",
      turnstileToken,
      utm_source: query.get("utm_source") ?? "",
      utm_medium: query.get("utm_medium") ?? "",
      utm_campaign: query.get("utm_campaign") ?? "",
      utm_term: query.get("utm_term") ?? "",
      utm_content: query.get("utm_content") ?? "",
      gclid: query.get("gclid") ?? "",
      fbclid: query.get("fbclid") ?? "",
      detectedLanguage,
    };

    const idempotencyFingerprint = JSON.stringify({
  ...payload,
  turnstileToken: "",
});

if (
  !idempotencyRef.current ||
  idempotencyRef.current.fingerprint !== idempotencyFingerprint
) {
  idempotencyRef.current = {
    fingerprint: idempotencyFingerprint,
    key: crypto.randomUUID(),
  };
}

const requestPayload = {
  ...payload,
  idempotencyKey: idempotencyRef.current.key,
};

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
      });

      const result = (await response.json().catch(() => ({}))) as ApiResponse;

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(
            result.error ||
              "Some details are invalid or missing. Please review the form.",
          );
        }

        if (response.status === 403) {
          throw new Error(
            "The security check failed. Please complete it again.",
          );
        }

        if (response.status === 413) {
          throw new Error(
            "Your submission is too large. Please shorten the text fields.",
          );
        }

        if (response.status === 429) {
          throw new Error(
            "Too many attempts were made. Please wait a little and try again.",
          );
        }

        if (response.status === 503) {
          throw new Error(
            "Registration is temporarily unavailable. Please try again later.",
          );
        }

        throw new Error(
          "We couldn't submit your registration. Please try again later.",
        );
      }

      setIsSuccess(true);
      setStatus(
        priority === "priority"
          ? "Your registration has been received. No payment has been taken; the ₹50 priority payment step is not connected yet."
          : "Your registration has been received. We have not taken any payment.",
      );

      // Keep the submitted form visible for the user's reference.
      // Do not reset the form or issue any additional requests.
      void result;
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );

      setTurnstileToken("");

      const widgetId = turnstileWidgetIdRef.current;
      if (widgetId && window.turnstile) {
        window.turnstile.reset(widgetId);
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="registration-page">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setIsTurnstileReady(true)}
      />

      <header className="registration-header">
        <Link className="registration-brand" href="/">
          <Image
            className="registration-logo"
            src="/logo/CD%20logo.png"
            alt={`${BRAND_NAME} logo`}
            width={42}
            height={48}
            priority
          />
          <span>{BRAND_NAME}</span>
        </Link>
        <Link className="registration-back-link" href="/">
          Back to home
        </Link>
      </header>

      <section className="registration-intro">
        <p className="registration-eyebrow">YOUR FIRST STEP</p>
        <h1>Tell us a little about your situation.</h1>
        <p>
          Share a few details so our team can understand your concerns and
          discuss the support that may be suitable for you.
        </p>
        <p className="registration-note">
          Debt settlement outcomes are not guaranteed. Your options depend on
          your circumstances and the relevant creditors.
        </p>
      </section>

      <form
        className="registration-form"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
      >
        <section className="registration-section">
          <h2>1. Contact details</h2>
          <p>How can our team reach you?</p>

          <div className="registration-grid">
            <label className="registration-field">
              <span>Full name *</span>
              <input
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
              />
            </label>

            <label className="registration-field">
              <span>Mobile number *</span>
              <input
                name="mobile"
                type="tel"
                autoComplete="tel-national"
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                value={mobile}
                onChange={(event) =>
                  setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))
                }
                required
              />
              <small>Enter your 10-digit Indian mobile number.</small>
            </label>

            <label className="registration-field">
              <span>Email address *</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>

            <label className="registration-field">
              <span>Preferred language *</span>
              <select name="preferredLanguage" defaultValue="" required>
                <option value="" disabled>
                  Choose a language
                </option>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="mr">Marathi</option>
              </select>
            </label>

            <label className="registration-field registration-field-full">
              <span>Current address *</span>
              <textarea
                name="address"
                autoComplete="street-address"
                maxLength={500}
                rows={3}
                required
              />
            </label>

            <div className="registration-field registration-field-full">
              <label className="registration-checkbox">
                <input
                  type="checkbox"
                  checked={sameWhatsApp}
                  onChange={(event) => {
                    setSameWhatsApp(event.target.checked);
                    if (event.target.checked) setWhatsApp("");
                  }}
                />
                <span>My WhatsApp number is the same as my mobile number.</span>
              </label>
            </div>

            {!sameWhatsApp && (
              <label className="registration-field registration-field-full">
                <span>WhatsApp number *</span>
                <input
                  name="whatsApp"
                  type="tel"
                  inputMode="numeric"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={whatsApp}
                  onChange={(event) =>
                    setWhatsApp(
                      event.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  required
                />
              </label>
            )}
          </div>
        </section>

        <section className="registration-section">
          <h2>2. Employment and debt</h2>
          <p>Help us understand your current financial situation.</p>

          <div className="registration-grid">
            <label className="registration-field">
              <span>Employment status *</span>
              <select name="employmentStatus" defaultValue="" required>
                <option value="" disabled>
                  Select status
                </option>
                <option value="salaried">Salaried</option>
                <option value="self-employed">Self-employed</option>
                <option value="unemployed">Unemployed</option>
                <option value="retired">Retired</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="registration-field">
              <span>Employment details</span>
              <input
                name="employmentDetails"
                type="text"
                maxLength={200}
                placeholder="Optional"
              />
            </label>

            <label className="registration-field">
              <span>Credit card debt (₹) *</span>
              <input
                name="creditCardDebt"
                type="number"
                min="0"
                max="1000000000000"
                step="0.01"
                defaultValue="0"
                required
              />
            </label>

            <label className="registration-field">
              <span>Personal loan debt (₹) *</span>
              <input
                name="personalLoanDebt"
                type="number"
                min="0"
                max="1000000000000"
                step="0.01"
                defaultValue="0"
                required
              />
            </label>

            <label className="registration-field registration-field-full">
              <span>Type of debt *</span>
              <select name="debtType" defaultValue="" required>
                <option value="" disabled>
                  Select debt type
                </option>
                <option value="personal-loan">Personal loan</option>
                <option value="credit-card">Credit card</option>
                <option value="both">Both</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="registration-field registration-field-full">
              <span>Describe your situation *</span>
              <textarea
                name="issueDetails"
                rows={4}
                maxLength={3000}
                required
                placeholder="Tell us about your debt concerns and the help you are seeking."
              />
            </label>
          </div>
        </section>

        <section className="registration-section">
          <h2>3. Collection calls and concerns</h2>
          <p>Tell us whether you are experiencing collection-related issues.</p>

          <div className="registration-grid">
            <label className="registration-field">
              <span>Are you receiving collection calls? *</span>
              <select name="harassmentCalls" defaultValue="" required>
                <option value="" disabled>
                  Select an option
                </option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="sometimes">Sometimes</option>
              </select>
            </label>

            <label className="registration-field">
              <span>Level of concern *</span>
              <select name="severity" defaultValue="" required>
                <option value="" disabled>
                  Select a level
                </option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="registration-field registration-field-full">
              <span>Collection call details</span>
              <textarea
                name="harassmentDetails"
                rows={3}
                maxLength={2000}
                placeholder="Optional: describe the calls or concerns."
              />
            </label>
          </div>
        </section>

        <section className="registration-section">
          <h2>4. Choose your registration option</h2>
          <p>Select the option you would like to proceed with.</p>

          <div className="registration-priority-options">
            <label className="registration-priority-option">
              <input
                type="radio"
                name="priority"
                value="priority"
                checked={priority === "priority"}
                onChange={() => setPriority("priority")}
              />
              <span>
                <strong>₹50 priority registration</strong>
                <small>Intended for priority handling after the payment flow is implemented.</small>
              </span>
            </label>

            <label className="registration-priority-option">
              <input
                type="radio"
                name="priority"
                value="free"
                checked={priority === "free"}
                onChange={() => setPriority("free")}
              />
              <span>
                <strong>Free registration</strong>
                <small>Submit your enquiry without a registration fee.</small>
              </span>
            </label>
          </div>

          <p className="registration-help-text">
            Registration is connected, but payment processing and follow-up
            scheduling are not connected yet.
          </p>
        </section>

        <section className="registration-section">
          <h2>5. Consent and acknowledgement</h2>

          <label className="registration-checkbox">
            <input type="checkbox" name="legalConsent" required />
            <span>
              I have read and agree to the{" "}
              <Link href="/terms-of-service" target="_blank">
                Terms of Service
              </Link>{" "}
              and acknowledge the{" "}
              <Link href="/privacy-policy" target="_blank">
                Privacy Policy
              </Link>
              . *
            </span>
          </label>

          <label className="registration-checkbox">
            <input type="checkbox" name="whatsappConsent" required />
            <span>
              I expressly consent to Clear DebtWay contacting me on WhatsApp at
              the number provided for service-related communication and
              promotional/marketing messages. I understand that this consent is
              required for this registration flow. *
            </span>
          </label>

          <p className="registration-help-text">
            Both consent boxes must be checked to submit. Your consent records
            are stored with the registration. Please ensure the consent
            requirements are reviewed for legal compliance before public launch.
          </p>
        </section>

        <section className="registration-section">
          <h2>Security check</h2>
          <p>Please complete this check before submitting your registration.</p>
          <div
            className="registration-field registration-field-full"
            ref={turnstileContainerRef}
          />
          {!turnstileToken && (
            <p className="registration-help-text">
              The submit button will work after the security check is completed.
            </p>
          )}
        </section>

        <div className="registration-submit-area">
          <button
            className="registration-submit-button"
            type="submit"
            disabled={isSubmitting || isSuccess}
          >
            {isSubmitting
              ? "Submitting..."
              : isSuccess
                ? "Registration received"
                : priority === "priority"
                  ? "Continue with ₹50 priority"
                  : "Continue with free registration"}
          </button>

          <p>
            Submitting sends your enquiry and consent records to Clear DebtWay.
            No payment will be taken at this stage.
          </p>

          {status && (
            <p
              className="registration-status"
              role="status"
              aria-live="polite"
            >
              {status}
            </p>
          )}
        </div>
      </form>

      <footer className="registration-footer">
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms-of-service">Terms of Service</Link>
        <span>
          © {new Date().getFullYear()} {BRAND_NAME}
        </span>
      </footer>
    </main>
  );
}
