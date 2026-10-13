# ClearDebt Platform

Private monorepo for the ClearDebt public website and internal CRM.

## Planned applications

- `apps/web` — public website
- `apps/crm` — private CRM
- `packages/shared` — shared types and utilities
- `supabase/` — database migrations, Edge Functions, and development seed data
- `docs/` — project progress, decisions, and architecture

## Current stage

Repository bootstrap only. Application dependencies and Next.js apps have not yet been scaffolded.

See [docs/PROGRESS.md](docs/PROGRESS.md), [docs/DECISIONS.md](docs/DECISIONS.md), and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Security

Never commit real credentials or customer data. `.env.example` contains placeholders only. Keep server-only secrets out of browser bundles and use separate development and production resources.
