# PROGRESS

## Status: Phase 3 complete — ready for Phase 4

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
- [ ] **Kenzo's admin setup on hold** — Supabase email rate limit; steps: register at `/register`, then set `role = 'admin'` in profiles table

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
- [x] **Storage** — `supabase/storage.sql` — run this once to create the `avatars` bucket with public read + owner-scoped write/delete policies
- [x] Zero TypeScript errors, clean production build

### Still needed before profile pictures work
- [ ] Run `supabase/storage.sql` in the Supabase SQL Editor (creates the avatars bucket + policies)

---

## Open Questions

- EMIS brand colors or logo? (currently navy + amber — revisit in Phase 5)
- Vercel account + GitHub remote? (needed for Phase 5 deploy)
- Kenzo admin setup (see Phase 1 note)

---

## Phase 4 — Admin Interface (not started)
## Phase 5 — Polish & Deploy (not started)
