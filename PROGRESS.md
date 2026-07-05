# PROGRESS

## Status: All phases complete ✅

---

## Phase 1 — Foundation & Architecture ✅

- [x] Next.js 14 + TypeScript + Tailwind scaffold
- [x] Supabase wired up (`lib/supabase/client.ts` + `server.ts`)
- [x] Full DB schema (`supabase/schema.sql`) — all 9 tables
- [x] Row Level Security policies + `is_admin()` helper
- [x] `handle_new_user` trigger — auto-creates profiles row on signup
- [x] Auth: register / login / signout
- [x] Route protection middleware
- [x] `lib/auth/index.ts` — single source of truth for all permission checks
- [x] TypeScript types (`src/types/`)
- [x] Base layouts + nav shells (PublicNav, ParticipantNav, AdminNav, Footer)
- [x] Shared UI components: Button, Card, Input, Badge, Modal
- [x] Placeholder pages for every route
- [x] `site_settings` seeded with `welcome_message`
- [x] Design: navy + amber palette, Inter font, keyboard focus states
- [x] README.md + `.env.local.example`
- [x] Supabase credentials in `.env.local` ✅
- [x] Schema run in Supabase SQL Editor ✅
- [x] Ram registered + role set to `admin` ✅
- [ ] **Kenzo's admin setup on hold** — Supabase email rate limit; steps: register at `/register`, then use the Admins page UI to grant admin role

---

## Phase 2 — Public/Guest Interface ✅

- [x] Homepage — hero, three pillars, amber CTA banner
- [x] About page — intro, CAS context box, 4-step journey timeline
- [x] Team page — initials avatar until real photo added; easy to update via `LEADERS` array
- [x] Public announcements feed — live Supabase read, pinned first, empty state
- [x] Contact form — writes to `contact_messages`, success + error states
- [x] Shared `AnnouncementCard` component

---

## Phase 3 — Participant Interface ✅

- [x] **Dashboard** — welcome banner, quick links, upcoming events preview (next 3), roadmap progress preview (in_progress + upcoming items); admin users get a "Go to Admin" link
- [x] **Announcements** — all announcements (members see private ones too); each has a collapsible comment thread; post new comments inline; optimistic refresh after post
- [x] **Events** — server-fetched; upcoming / past split; list/calendar toggle; calendar = month-grid with event dots colour-coded by type; guest speaker section with initials avatar fallback
- [x] **Roadmap** — vertical timeline sorted by `order_index`; status dots (slate = upcoming, amber = in_progress, green = completed); status summary badges at top; empty state
- [x] **Submissions** — new submission form (title required; problem, solution, target_market, reflection optional); past submissions accordion; visible admin feedback shown inside each submission; refresh after new post
- [x] **Profile** — edit name, class/grade, bio; profile picture upload to Supabase Storage (`avatars` bucket); cache-busted URL stored to `profiles.profile_picture_url`; 2 MB / JPEG/PNG/WebP limit enforced
- [x] **Shared UI** — `Textarea` component added; shared `EventCard`, `RoadmapItemCard` in `src/components/shared/`
- [x] **Storage** — avatars bucket + policies in `schema.sql`

---

## Phase 4 — Admin Interface ✅

- [x] **package.json** — renamed from `emis-temp` to `emis-entrepreneurship`
- [x] **Dashboard** — stat cards: participant count, total submissions, submissions this week, upcoming events count, new contact messages count; recent contact message list with mailto links
- [x] **Participants** — searchable list (name or class) of all profiles with role badges; links to individual view; admins and participants shown in separate sections
- [x] **Participant detail** (`/admin/participants/[id]`) — profile header with photo; tabbed view: Submissions (read-only, full content expanded) + Notes (add/edit/delete, private vs. visible-to-participant toggle); breadcrumb nav
- [x] **Announcements** — create/edit (title, content, is_public toggle, is_pinned toggle); pin/unpin toggle button; delete with two-click confirm; pinned items sorted first
- [x] **Events** — create/edit (all fields: type, date, time, location, description, full guest speaker section); speaker photo upload to Supabase `speakers` bucket OR URL paste; delete; upcoming/past sections
- [x] **Roadmap** — create/edit (title, description, status, target date); up/down buttons for reordering (`order_index` swap); delete with two-click confirm
- [x] **Submissions** — searchable list of all submissions with participant name; expand/collapse per item; "Mark reviewed" / "Unmark" toggle; reviewed count displayed; link to participant profile
- [x] **Discussion** — searchable list of all comments with announcement context, author, date; delete with two-click confirm
- [x] **Admin management** — list current admins with "You" badge; add by email (uses `get_profile_id_by_email` RPC function); remove with two-click confirm; cannot remove yourself
- [x] **Handover Notes** — create/edit/delete own notes; all admin notes visible (oldest admin can see newest admin's notes); timestamps show "Updated" if edited
- [x] **SQL additions** — `supabase/phase4.sql` contains: `get_profile_id_by_email` function + `speakers` bucket + 4 storage policies; all appended to `schema.sql` for fresh setups
- [x] Zero TypeScript errors, clean production build (27 routes)

### Still needed before Phase 4 features fully work

- [ ] **Run `supabase/phase4.sql`** in the Supabase SQL Editor — creates the `speakers` bucket and the `get_profile_id_by_email` RPC function
- [ ] **Run `supabase/storage.sql`** (or the storage section in `schema.sql`) if the `avatars` bucket hasn't been created yet

---

## Open Questions

- EMIS brand colors or logo? (currently navy + amber — revisit in Phase 5)
- Vercel account + GitHub remote? (needed for Phase 5 deploy)
- Kenzo admin setup — once Kenzo registers, use Admin → Admin Management → "Grant admin access" to promote them
- Node.js upgrade: `@supabase/supabase-js` warns about Node <22 (non-breaking; no action needed until Vercel deploy)

---

## Phase 5 — Polish & Deploy ✅

- [x] **Mobile nav — PublicNav** — hamburger menu (`sm:hidden`), dropdown with all links + Sign in; logo links to `/`
- [x] **Mobile nav — ParticipantNav** — hamburger menu with 6 links + Sign out form; logo links to `/participant/dashboard`
- [x] **Mobile nav — AdminNav** — hamburger menu (`lg:hidden`, 2-column grid for 9 links) + Sign out; logo links to `/admin/dashboard`
- [x] **Loading boundaries** — `src/app/participant/loading.tsx` and `src/app/admin/loading.tsx` (spinner + "Loading…" centered)
- [x] **Error boundaries** — `src/app/participant/error.tsx` and `src/app/admin/error.tsx` (error message + "Try again" reset button)
- [x] **`// Future:` comments** — all §9 deferred v2 features annotated at natural extension points:
  - Points/badges → `Profile` interface
  - Certificates → `Submission` interface
  - Team formation → `Profile` interface (pre-existing)
  - Peer voting → `AnnouncementComment` interface
  - Email notifications → `SubmissionsAdmin` mark-reviewed hook
  - Analytics dashboards → `admin/dashboard/page.tsx`
  - Event waitlists → `Event` interface
  - Resources library → `participant/layout.tsx`
  - Real-time chat → `participant/layout.tsx`
  - File uploads → `Submission` interface (pre-existing)
- [x] **README deploy guide** — GitHub → Vercel step-by-step; env vars table; note to update `NEXT_PUBLIC_SITE_URL` after first deploy
- [x] **Clean production build** — 27 routes, zero TypeScript errors
