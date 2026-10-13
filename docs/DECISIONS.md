# ClearDebt Platform — Decision Log

Last updated: 14 October 2026

This document records decisions explicitly approved so far. Proposed items are marked as such and must not be treated as final until confirmed.

## Approved

### Project and workflow
- Build the public website first, then the CRM.
- Work in sprints and meaningful batches. Present the plan for a batch and wait for approval before making changes. Pause at significant security, cost, production, or irreversible-action gates.
- Ask subsystem-specific questions when that subsystem is about to be built rather than asking every outstanding question up front.
- User environment: Windows, Git Bash in VS Code.
- Keep Node.js `v26.8.1` and npm `11.19.0` for initial work; reassess if compatibility problems arise and before production/CI.

### Repository and architecture
- Private GitHub repository: `cleardebt`.
- Monorepo structure:
  - `apps/web` — public website
  - `apps/crm` — private CRM
  - `packages/shared` — shared types/utilities
  - `supabase/migrations`, `supabase/functions`, `supabase/seed.sql`
  - `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/ARCHITECTURE.md`
  - `.github/workflows`
  - `.env.example`
- Hosting direction: Vercel for both standard Next.js apps. Cloudflare is optional for DNS/security.
- Supabase region: Mumbai, India.
- Separate Supabase development and production projects.
- Use Next.js App Router and TypeScript, Tailwind CSS, shadcn/ui, Framer Motion/Lottie where useful, next-intl, next/font, and next/image.

### CRM roles and leads
- Roles: Admin; combined Legal Executive & Telecaller; Advocate.
- Admin manually assigns paid priority leads.
- Free-lead follow-up delay should be configurable, with a proposed 3–5 day range. Exact value is not yet selected.

### Public form
- Required fields captured in the progress ledger; final field validation and conditional behavior will be decided during the registration sprint.
- PAN, Aadhaar, and DOB are not to be collected on the public form.
- WhatsApp consent must be separate from acceptance of Terms and Privacy Policy; final implementation details are deferred to the registration sprint.
- ₹50 priority payment is optional; users can skip it.

## Proposed / not yet finalized

- Exact free-lead delay (within the discussed 3–5 day range).
- Final languages available at launch.
- Conditional behavior when a user indicates no recovery/harassment calls.
- Cloudflare DNS/security adoption.
- E-sign provider.
- WhatsApp Business API versus `wa.me` click-to-send.
- Email provider.
- Final production hosting plan and cost review.
- Monthly payment due date, grace period, and lock-state implementation details.
- Final legal wording, consent wording, retention periods, and advocate-approved templates.

## Security principles

- Never commit secrets or paste credentials into chat.
- `.env.example` contains placeholder values only.
- Supabase service-role credentials remain server-only.
- Enable RLS on exposed tables and write/test explicit policies.
- Private storage for customer documents; use authorization and short-lived signed URLs.
- Never store full Aadhaar.
- Protect PAN and DOB; log sensitive views/downloads.
- Verify payment provider webhooks server-side.

## S0 — Development foundation
- Use npm workspaces for the monorepo.
- Use Next.js App Router with TypeScript, Tailwind CSS, ESLint, and
  src/ directories for both web and CRM applications.
- Initial scaffold version observed: Next.js 16.4.0.
- Keep the current Node.js v26 environment for development as previously
  approved; reassess compatibility before production/CI.
- Do not run npm audit fix --force to address the current development
  dependency findings because its proposed Next.js ESLint configuration
  downgrade is a breaking change.
- Production dependency audit reported zero vulnerabilities. Development
  dependency audit findings remain open and must be reassessed before
  production/CI.
- The unrs-resolver install script remains unapproved pending need and
  compatibility review.

## S1 Foundation Decisions

- Both Next.js applications consume the local `@cleardebt/shared` workspace package.
- Shared package exports are currently minimal and will expand as common types and utilities are defined.
- The CRM foundation page is explicitly an internal placeholder, not an authenticated or access-controlled CRM.
- CRM pages should discourage search indexing; this metadata setting is not a substitute for access control.
- Development dependency audit findings and the `unrs-resolver` install-script warning are documented for follow-up. Do not use a forced downgrade or approve install scripts without reviewing compatibility and provenance.
