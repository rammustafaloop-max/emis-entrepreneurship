# PROGRESS

## Status: Phase 1 complete (pending Supabase credentials + schema run)

## Phase 1 — Foundation & Architecture ✅

### Done
- [x] Next.js 14 + TypeScript + Tailwind scaffold
- [x] Supabase `@supabase/ssr` + `@supabase/supabase-js` installed; `lib/supabase/client.ts` + `lib/supabase/server.ts` wired up
- [x] Full DB schema in `supabase/schema.sql` (all 9 tables from §4 of PROJECT_PLAN.md)
- [x] Row Level Security policies for all tables + `is_admin()` helper function (§5)
- [x] `handle_new_user` trigger auto-creates a `profiles` row on signup with `role = 'participant'`
- [x] Auth: register / login pages + `auth/signout` POST route
- [x] Route protection middleware (`/participant/*` requires login, `/admin/*` requires admin role)
- [x] `lib/auth/index.ts` — single source of truth for `getSession`, `getUser`, `getProfile`, `requireAuth`, `requireRole`, `requireAdmin`
- [x] TypeScript types in `src/types/` mirroring every DB table
- [x] Base layouts + nav shells: PublicNav, ParticipantNav, AdminNav, Footer
- [x] Three route groups: `(public)`, `(auth)`, `participant`, `admin`
- [x] Shared UI components: Button, Card, Input, Badge, Modal
- [x] Placeholder pages for every route in §3
- [x] Participant dashboard: real functionality — reads profile + site_settings welcome_message, shows quick links
- [x] `site_settings` seeded with `welcome_message` row in schema.sql
- [x] Design: navy + amber palette, Inter font, keyboard focus states — per §7
- [x] `# Future:` comments at natural extension points (submissions, events, profiles, public pages)
- [x] README.md: purpose, stack, folder structure, local setup, roles explanation, Future Features table
- [x] `.env.local.example` with clear instructions
- [x] Zero TypeScript errors

### Still needed before Phase 1 is fully live
- [ ] User creates a Supabase project and copies credentials into `.env.local`
- [ ] User runs `supabase/schema.sql` in the Supabase SQL Editor
- [ ] Ram and Kenzo register accounts, then manually set their `role = 'admin'` in the Supabase Table Editor

## Open Questions
- EMIS brand colors or logo? (currently using navy + amber — can refine in Phase 5)
- Vercel account + GitHub remote set up? (needed before Phase 5 deploy)

## Phase 2 — Public/Guest Interface (not started)
## Phase 3 — Participant Interface (not started)
## Phase 4 — Admin Interface (not started)
## Phase 5 — Polish & Deploy (not started)
