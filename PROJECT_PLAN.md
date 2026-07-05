# EMIS Entrepreneurship CAS — Project Plan

## 1. What this is

A real, live website supporting an entrepreneurship CAS activity at EMIS, run by **Ram** and **Kenzo**. Around **65 participants**. This is not a throwaway demo — build it properly, but in scoped phases so quality stays high at every step.

Three interfaces:
- **Public/Guest** — anyone, no account needed
- **Participant** — registered students
- **Admin** — Ram, Kenzo, and whoever leads the project after they graduate

A recurring priority throughout: **this needs to survive a leadership handoff.** Ram and Kenzo will eventually graduate. Nothing should be hardcoded to them personally — roles, admin access, and documentation all need to make it easy for the next leaders to pick this up with no developer involved.

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** | One codebase handles both frontend and backend (server actions / API routes) — no separate backend service needed. File-based routing maps cleanly onto the three interfaces. TypeScript catches data-shape mistakes as the schema grows, which matters given how often this project will be extended. |
| Styling | **Tailwind CSS** | Utility classes get to a clean, consistent, modern look fast, without hand-rolling a design system. |
| Database + Auth + File storage | **Supabase** (Postgres) | One service covers a real relational database, ready-made authentication, and file storage (profile pictures, guest speaker photos) — so we're not building login security or file handling from scratch. Row-level security enforces "participants see their own data, admins see everything" at the database level, not just in the UI. |
| Hosting | **Vercel** (app) + **Supabase Cloud** (data) | Both deploy straight from GitHub with a generous free tier and close to zero DevOps — important since nobody on this project is a full-time developer. |

This is one of the most common, well-documented setups for exactly this kind of project (auth + roles + forms + file uploads + admin panel), which also means Claude Code has strong reference material to draw from.

## 3. Folder structure

```
/src
  /app
    /(public)
      layout.tsx            → public nav + footer
      page.tsx               → homepage
      about/page.tsx
      team/page.tsx
      announcements/page.tsx
      contact/page.tsx
    /(auth)
      login/page.tsx
      register/page.tsx
    /participant
      layout.tsx             → participant nav, requires login
      dashboard/page.tsx
      announcements/page.tsx
      events/page.tsx
      roadmap/page.tsx
      submissions/page.tsx
      profile/page.tsx
    /admin
      layout.tsx             → admin nav, requires admin role
      dashboard/page.tsx      → stats
      participants/page.tsx
      announcements/page.tsx
      events/page.tsx
      roadmap/page.tsx
      submissions/page.tsx
      discussion/page.tsx     → moderate comments
      admins/page.tsx         → add/remove admins
      handover-notes/page.tsx
  /components
    /ui                       → Button, Card, Input, Badge, Modal
    /layout                   → nav variants, footer
    /shared                   → AnnouncementCard, EventCard, RoadmapItem, etc.
  /lib
    /supabase                 → client.ts, server.ts
    /auth                     → getSession(), requireRole() — single source of truth for permission checks
    /utils
  /types                      → shared TypeScript types mirroring the DB tables
  middleware.ts                → route protection by session + role
```

## 4. Data model

All tables live in Supabase Postgres. Build the **full schema in Phase 1**, even though most tables won't have a UI until Phase 3/4 — this avoids awkward migrations once real data (65 people) is in the system.

**profiles** (extends Supabase's built-in `auth.users`)
- id (uuid, FK → auth.users.id)
- full_name
- role (text: `'participant'` | `'admin'`, default `'participant'`) — kept as a single simple field, but every permission check in the app routes through one shared helper, so adding a new role later (e.g. `'helper_admin'`) is a small change, not a rewrite
- cohort_year (int) — which year's cohort this participant belongs to; added now because it's awkward to backfill once multiple years of data are mixed together
- class_or_grade (text, nullable)
- profile_picture_url (text, nullable)
- bio (text, nullable)
- created_at

**announcements**
- id, title, content
- author_id (FK → profiles)
- is_pinned (bool, default false)
- is_public (bool, default true) — controls whether guests see it or it's participant-only
- created_at, updated_at

**announcement_comments** (the discussion-board feature)
- id, announcement_id (FK), author_id (FK → profiles), content, created_at
- Visible to all logged-in users and admins by default — deliberate choice over private messaging, see §6

**events**
- id, title, description
- event_type (`'workshop'` | `'guest_speaker'` | `'deadline'` | `'pitch_day'` | `'other'`)
- event_date, event_time (nullable), location (nullable)
- guest_speaker_name, guest_speaker_bio, guest_speaker_photo_url (all nullable)
- created_by (FK), created_at, updated_at

**roadmap_items** (the curriculum/roadmap feature — separate from events)
- id, title, description
- order_index (int, for manual reordering)
- target_date (date, nullable) — optional, so a topic can exist before it has a firm date
- status (`'upcoming'` | `'in_progress'` | `'completed'`, default `'upcoming'`)
- created_by, created_at, updated_at

**submissions** (idea/reflection form)
- id, participant_id (FK → profiles)
- title, problem, solution, target_market, reflection (all text, nullable except title — structured fields are much easier to review at a glance than one big text box)
- status (`'submitted'` | `'reviewed'`, default `'submitted'`)
- created_at, updated_at

**participant_notes** (admin comments on a participant)
- id, participant_id (FK), admin_id (FK), content
- visibility (`'private'` | `'visible_to_participant'`) — supports both admin-only tracking notes and feedback the participant actually sees, from one table
- created_at

**contact_messages**
- id, name, email, message
- status (`'new'` | `'replied'`, default `'new'`)
- created_at

**handover_notes** (private, admin-only — leadership transition)
- id, author_id (FK), content, created_at, updated_at

**site_settings** (small key-value table)
- key (text, primary key), value (text), updated_at
- Used for things like the editable welcome message

## 5. Roles & permissions

- One `role` field on `profiles`. Every route and query checks role through a single shared helper in `lib/auth` — never scatter `if (user.role === 'admin')` checks across individual pages.
- Route protection lives in `middleware.ts`: `/participant/*` requires any logged-in user, `/admin/*` requires `role = 'admin'`, everything else stays public.
- Supabase Row Level Security enforces the same rules at the database level, not just the UI:
  - Participants can read/update their own profile and submissions, and read most public content
  - Admins can read/write everything
  - Anyone (including logged-out users) can read public announcements, events, roadmap items, and team info
- New admins are added from inside the Admin UI (§8, Phase 4) — never hardcoded to Ram/Kenzo's accounts specifically. The first two admin accounts (Ram, Kenzo) get their role set manually once, directly in the database, since there's no public "become an admin" flow.

## 6. A few specific decisions worth remembering

- **Discussion, not private chat:** participants comment on announcements, visible to everyone including admins by default. Private messaging was deliberately left out — for a school setting, private DMs between students raise a real oversight/privacy question that's a policy call for Ram/Kenzo/the school, not just a technical one. A public discussion board sidesteps that and can always be upgraded later.
- **Admin comments on participants** support both private notes and visible feedback via the `visibility` field — no need for two separate systems.
- **Roadmap vs. Events:** Events are specific, dated happenings (a guest speaker on a set day). The roadmap is the overall learning plan/phases, with optional dates — a topic can be listed before it's scheduled.

## 7. Design direction

The subject here is **students building early-stage ideas** — sketchbook-to-pitch energy, not generic corporate SaaS and not childish either. Avoid the visual defaults AI tools tend to reach for by default (a cream background with a terracotta accent and serif display face; a near-black background with a single neon accent; a hairline-rule "newspaper" layout) — none of these says "student entrepreneurship" specifically. Ground type, color, and layout choices in the actual subject: ideas in motion, iteration, momentum, building something real while still in school. Pick a real, specific palette and type pairing and justify it against this brief. If Ram or Kenzo have EMIS brand colors or a logo, use them as a starting constraint; otherwise design an original identity for the project.

Baseline quality bar regardless of visual direction: responsive down to mobile (students will check this on their phones), visible keyboard focus states, no animation for animation's sake.

## 8. Build roadmap

Build **one phase at a time**. Each phase should be a complete, working slice — don't start the next phase until the current one is confirmed done.

### Phase 1 — Foundation & Architecture
- Next.js + TypeScript + Tailwind project setup
- Supabase connected (Postgres, Auth, Storage) — ask the user for credentials, don't invent them
- Full database schema from §4, with Row Level Security policies from §5
- Auth: register/login/logout via Supabase Auth; `profiles` row auto-created on signup with `role = 'participant'` by default
- Route protection middleware (guest / participant / admin)
- Base layout + navigation shells for all three interfaces
- Shared UI component starter kit (Button, Card, Input, Badge, Modal), styled per §7
- Placeholder pages for every route in §3 — real functionality only for auth pages and a basic dashboard ("Logged in as [name], role: [role]")
- `site_settings` table seeded with a `welcome_message` row, shown on the participant dashboard
- README.md: project purpose, stack, folder structure, how to run locally, how roles work, and a "Future Features" section listing where each deferred v2 feature (§9) would plug in
- `# Future:` code comments at natural extension points (e.g. on `submissions`, "file upload support can attach here"; on `profiles`, "team_id can be added here for team formation")
- Do **not** build full feature UIs yet — that's Phases 2–4

### Phase 2 — Public/Guest Interface
- Homepage (what the project is, CTA to register)
- About page (EMIS + CAS context — placeholder copy, easy to edit later)
- Meet the Team page (Ram, Kenzo — placeholder bios/photos)
- Public announcements feed (reads `announcements` where `is_public = true`)
- Contact form (writes to `contact_messages`)

### Phase 3 — Participant Interface
- Dashboard: welcome message, quick links, upcoming event/roadmap preview
- Announcements page with comment thread per announcement
- Events page (list/calendar view), showing guest speaker details when present
- Roadmap page (timeline/list of `roadmap_items` with status)
- Submission form (idea/reflection, structured fields) + view own past submissions and any visible admin feedback
- Profile page: edit name/bio, upload profile picture

### Phase 4 — Admin Interface
- Dashboard: stats (participant count, submissions this week/total, upcoming events)
- Participants: searchable list (65 people — search matters from day one), individual participant view (their submissions + notes)
- Announcements: create/edit/delete/pin
- Events: create/edit/delete, guest speaker fields + photo upload
- Roadmap: create/edit/delete/reorder
- Submissions: view all, mark reviewed
- Discussion: view/moderate all comments (delete if needed)
- Participant notes: add private or visible feedback
- Admin management: view current admins, add a new one by email, remove one
- Handover notes: private page for outgoing → incoming leader notes

### Phase 5 — Polish & Deploy
- Mobile responsiveness pass
- Empty / loading / error states throughout
- Visual polish pass against §7
- Deploy: Vercel (app) + production Supabase project
- Final README + comments pass confirming every §9 item has an obvious extension point

## 9. Deliberately deferred to v2+

Points/badges, certificates, team formation UI, peer voting, email notifications, analytics dashboards, event waitlists, a resources library, real-time private chat.

These aren't forgotten — §4's schema and §8's code comments leave room for all of them without reshaping existing data.

## 10. Working agreement for Claude Code sessions

- One phase per session where practical. Confirm a phase is genuinely done before moving to the next.
- Maintain a `PROGRESS.md`: what's done, what's next, and any open questions — read it at the start of each session, update it at the end.
- If something needs an external credential (Supabase keys, etc.), stop and ask rather than guessing or inventing placeholder values that look real.
- Don't build anything from §9 unless explicitly asked.
