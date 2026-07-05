# CLAUDE.md

## Project
A website for an entrepreneurship CAS project at EMIS (run by Ram & Kenzo, ~65 participants). Three interfaces: public/guest, participant, admin — must survive a leadership handoff after Ram and Kenzo graduate, so nothing is hardcoded to them personally.

Full architecture, data model, and phase-by-phase feature spec live in `PROJECT_PLAN.md`. Read the relevant section at the start of each phase — don't rely on memory of it from a previous session.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth + Storage)
- Deployed on Vercel

## Conventions
- Keep the three interfaces cleanly separated in routing: `app/(public)`, `app/participant`, `app/admin`
- All role/permission checks go through the shared helper in `lib/auth` — never inline a role check on a page
- Add a `# Future:` comment at any natural extension point for a v2 feature (see PROJECT_PLAN.md §9 for the list)
- Don't implement anything from the "deferred to v2+" list unless explicitly asked

## Process
- Build one phase at a time. Do not start the next phase until told to.
- Maintain `PROGRESS.md` — what's done, what's next, open questions. Read it at the start of a session, update it at the end.
- If an external credential is needed (Supabase URL/keys, etc.) and isn't in `.env.local`, stop and ask — don't guess or invent placeholder values that look real.
