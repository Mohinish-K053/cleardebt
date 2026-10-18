# ClearDebt Platform — Progress Ledger

Last updated: 14 October 2026

## Current status

- Current sprint: S0 — Foundation
- Current batch: Repository Bootstrap
- Approved hosting direction: Vercel for both standard Next.js applications; Cloudflare is optional for DNS/security.
- Approved Supabase region: Mumbai, India.
- Repository: private GitHub repository named `cleardebt`.
- Local project path reported by user: `~/Desktop/CRM-Proj/cleardebt` (Git Bash on Windows).
- Local Git branch: `main`.
- Git remote: `origin` → `https://github.com/Mohinish-K053/cleardebt.git`.
- `git ls-remote origin` returned no output at the last check.
- No application code, dependencies, cloud projects, or CI workflows have been created in this project yet.

## Confirmed decisions

- OS/workflow: Windows, Git Bash in VS Code.
- Installed Node.js: `v26.8.1`; npm: `11.19.0`. Keep for initial development and reassess if compatibility issues arise and before production/CI.
- Git version reported: `2.49.0.windows.1`.
- Monorepo layout: `apps/web`, `apps/crm`, `packages/shared`, `supabase/`, `docs/`, `.github/workflows/`.
- Hosting direction: Vercel for both Next.js apps.
- Supabase: separate development and production projects, Mumbai region.
- CRM roles: Admin; combined Legal Executive & Telecaller; Advocate.
- Paid priority leads are manually assigned by an Admin.
- Free leads become eligible for follow-up after a configurable delay in the proposed 3–5 day range; exact value remains undecided.

## Product requirements captured

- Public website before CRM.
- Public form captures customer name, mobile, email, preferred language, debt type, applicable personal-loan/credit-card amounts, total debt amount where calculable, employment status, recovery/harassment calls, issue type, WhatsApp number with “same as mobile” option, address, acceptance of Privacy Policy and Terms, and optional ₹50 priority payment or skip.
- Severity and brief problem description are optional.
- WhatsApp consent should be separate from Terms/Privacy acceptance and should not be bundled as mandatory consent; final UX and recording details to be decided in the form sprint.
- Do not collect PAN, Aadhaar, or DOB on the public registration form; these are for the later staff workflow.
- Language catalogue and launch languages remain to be decided; design should be extensible.
- Legal copy, agreement wording, and notices require client/advocate review.
- No guaranteed-outcome claims, fabricated testimonials/metrics, or unsupported claims such as “RBI approved” or “100% legal”.
- Sensitive files belong in private storage with authorized access and short-lived signed URLs. Never store full Aadhaar. PAN and DOB require protection/encryption. Record consent versions/timestamps and audit sensitive access.
- Payment confirmation must be based on verified provider webhooks, not browser redirects alone.

## Not done yet

- Repository bootstrap files have been packaged but have not been copied into the local repository or verified there.
- Initial commit/push not yet verified.
- Next.js apps have not been scaffolded.
- Supabase development/production projects have not been created.
- Vercel projects/deployments have not been created.
- CI workflows have not been configured.

## Open items to resolve in the relevant sprint

- Exact free-lead delay within the proposed 3–5 day range.
- Final launch language list and conditional behavior for issue/harassment questions.
- Cloudflare DNS/security decision and exact domain/DNS plan.
- E-sign provider selection after current pricing, sandbox, and legal requirements are checked.
- WhatsApp approach: click-to-send `wa.me` versus Business API.
- Email provider/free-tier suitability.
- Hosting plan costs and production region/runtime configuration.
- Retention/deletion policy, backups, restore tests, and legal approval.
- Exact monthly billing lock and grace-period behavior.
- Required legal templates and client-approved website content.

## Next action

Copy the approved bootstrap files into the local repository, inspect them, then stage/commit/push the initial documentation and scaffold. After that, proceed to the next approved S0 setup batch.

## S0 — Development Environment and Next.js Foundation
Last updated: 14 October 2026

### Completed
- Configured the root npm workspace for apps/* and packages/*.
- Scaffolded apps/web and apps/crm with Next.js 16.4.0, App Router,
  TypeScript, Tailwind CSS, ESLint, and src/ directories.
- Added the initial @cleardebt/shared package.
- Installed dependencies and generated package-lock.json.
- ESLint passed for both applications.
- Standalone TypeScript checks passed for both applications after
  the initial builds generated Next.js route types.
- Production builds passed for both applications.
- npm audit --omit=dev reported zero vulnerabilities.

### Outstanding
- npm audit reports five high-severity findings associated with the
  development/lint dependency chain involving braces, micromatch,
  fast-glob, @next/eslint-plugin-next, and eslint-config-next.
- Do not use npm audit fix --force: its proposed eslint-config-next
  downgrade is incompatible with the selected Next.js 16 setup.
- unrs-resolver@1.12.2 is a development dependency used by
  eslint-import-resolver-typescript and is absent from the production
  dependency tree. Its install script has not been approved.
- Revisit development dependency advisories and the install-script
  warning before production/CI setup.
- Formatting automation and CI/CD remain future work.

### Next
- Review staged changes, confirm checks, and commit S0.
- Keep Supabase, Vercel, CI/CD, and production credentials out of scope
  until their respective approved batches.

## S1 — Shared UI and Application Foundations

Status: implementation complete; final staged review pending.

- Added the `@cleardebt/shared` workspace package with initial brand constants and shared types.
- Linked the shared package to both the public website and CRM applications.
- Configured both Next.js apps to transpile the shared workspace package.
- Replaced the public website starter screen with an initial ClearDebt informational landing page and responsive brand styling.
- Replaced the CRM starter screen with an internal foundation screen and responsive styling.
- Set application metadata and configured the CRM metadata to discourage indexing.
- Removed default starter assets.
- Verification passed: lint, TypeScript checks, production builds for both apps, and `git diff --check`.
- Security/dependency note: the development dependency audit findings and `unrs-resolver` install-script warning remain unresolved; no forced dependency downgrade or script approval was performed.
- Next: inspect the staged diff, then commit and push S1 after review.

## S2A — Supabase Environment and Configuration Design

Status: configuration template and documentation changes prepared.

- Clarified that the root `.env.example` is a reference template, not
  an automatically loaded Next.js environment file.
- Documented app-specific local environment files for `apps/web` and
  `apps/crm`, plus separate Vercel environment scopes.
- Documented development/production Supabase separation and public
  publishable-key versus server-only secret boundaries.
- No credentials, cloud resources, application code, database schema,
  migrations, or dependencies were changed in this checkpoint.
- Remaining: inspect the diff, run repository hygiene checks, then
  obtain review approval before committing and pushing S2A.

## S2B — Supabase CLI setup

- Status: CLI installed locally as a root development dependency.
- Version: `supabase@2.121.0`; verified with `npx supabase --version`.
- Windows x64 CLI binary is installed under the Supabase package dependency tree.
- Added `supabase/.temp/` to `.gitignore` to keep generated CLI state out of Git.
- Outstanding dependency warnings: `npm audit` reports five high-severity findings; `unrs-resolver@1.12.2` has an install script not yet approved. No forced audit fix or install-script approval was applied.
- Not yet started: local Supabase initialization, hosted project linking, database schema, migrations, authentication, and RLS.
