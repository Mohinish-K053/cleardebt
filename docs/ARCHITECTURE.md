# ClearDebt Platform — Architecture

Last updated: 14 October 2026

## High-level system

```text
Customers
   |
   v
Public Website (apps/web) ----------------------+
   |                                            |
   | registration / payment initiation          |
   v                                            v
Supabase server-side functions              Payment Provider
   |                                            |
   | verified event processing <--- signed webhook
   v
Supabase (Mumbai, India)
   - Postgres
   - Auth
   - private Storage
   - Edge Functions / scheduled jobs as required
   ^
   |
Private CRM (apps/crm)
   - Admin
   - Legal Executive & Telecaller
   - Advocate
```

## Applications and deployment

- `apps/web`: public ClearDebt website, SEO pages, localized content, registration, payment initiation, and thank-you flow.
- `apps/crm`: private operational CRM for lead assignment, calls, cases, payment links, agreements, e-sign, monthly billing, notices, advocate review, and audit views.
- Deploy the two Next.js apps as separate Vercel projects so environments, domains, access, and deployment lifecycles can be managed independently.
- Cloudflare may later be used for DNS/security, but it is not a required application runtime in the approved direction.
- Keep development and production resources separate. Do not use production customer data for development.

## Proposed repository layout

```text
cleardebt/
├── apps/
│   ├── web/
│   └── crm/
├── packages/
│   └── shared/
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed.sql
├── docs/
│   ├── PROGRESS.md
│   ├── DECISIONS.md
│   └── ARCHITECTURE.md
├── .github/
│   └── workflows/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Security boundaries

- Browser clients must never receive service-role credentials or other privileged secrets.
- Use Supabase Auth for authenticated CRM access; define role-aware authorization and enforce it in server operations and database RLS policies.
- Enable and test RLS for every exposed table.
- Store customer documents in private buckets. Only grant access after server-side authorization; use short-lived signed URLs when appropriate.
- Never store full Aadhaar. Protect PAN and DOB, and log sensitive document access.
- Record consent text/version and timestamp, with other metadata only where justified and disclosed.
- Treat provider redirects as user experience only; payment status must be confirmed from a verified webhook.
- Avoid logging secrets, full identity data, or unnecessary personal information.
- Use `.env.example` only for variable names and harmless placeholders. Actual environment files must be ignored by Git.

## Operational requirements

- Use database migrations as the source of truth for schema changes.
- Keep development and production Supabase projects separate.
- Plan backup and restore testing, retention/deletion policy, audit logging, and incident response before production.
- Review privacy notices, terms, consent language, agreement templates, and legal notice templates with the client’s advocate.
- Do not publish unsupported legal/financial claims, guaranteed outcomes, fabricated testimonials, or fabricated metrics.

## Not yet decided

- Exact hosting plans, custom domains, and deployment region configuration.
- E-sign, email, and WhatsApp providers.
- Detailed table schema, RLS policies, and data retention periods.
- Final locale catalogue and launch languages.
- Production monitoring and alerting configuration.

## Development foundation status — S0
- apps/web: Next.js App Router application for the public website.
- apps/crm: separate Next.js App Router application for the CRM.
- packages/shared: initial shared TypeScript package.
- Root npm workspaces manage application dependencies and scripts.
- Both applications passed ESLint, standalone TypeScript checks after
  build-generated types were present, and production builds.
- No Supabase integration, production secrets, deployment, or CI/CD was
  configured in S0.
- Security note: production dependency audit reported zero vulnerabilities;
  development/lint dependency advisories remain open. Do not treat this
  as a clean full-tree audit.

## Application Foundation

- `apps/web`: public-facing ClearDebt website.
- `apps/crm`: internal CRM application foundation.
- `packages/shared`: local workspace package for shared brand constants, types, and future reusable utilities.
- Both applications use Next.js App Router, TypeScript, and Tailwind CSS.
- The CRM foundation screen is not production-ready for real customer data until authentication, authorization, server-side access checks, and audit controls are implemented.
- Shared package consumption is configured through each app's `transpilePackages` setting.
