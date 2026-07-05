# EMIS Entrepreneurship

A website supporting the EMIS Entrepreneurship CAS activity — ~65 participants, three interfaces (public, participant, admin).

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** (navy + amber palette — see `tailwind.config.ts`)
- **Supabase** — Postgres, Auth, Row Level Security, Storage
- **Vercel** for hosting

## Running locally

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.local.example .env.local
# Fill in your Supabase URL and keys (see Supabase section below)

# 3. Run the schema against your Supabase project
# Paste supabase/schema.sql into the Supabase SQL Editor and run it

# 4. Start the dev server
npm run dev
```

## Folder structure

```
src/
  app/
    (public)/          → public-facing pages (nav + footer); routes: /, /about, /team, /announcements, /contact
    (auth)/            → login / register pages (centered layout)
    participant/       → requires login; routes: /dashboard, /announcements, /events, /roadmap, /submissions, /profile
    admin/             → requires admin role; routes: /dashboard, /participants, /announcements, /events, /roadmap,
                         /submissions, /discussion, /admins, /handover-notes
    auth/signout/      → POST route that signs out and redirects home
  components/
    ui/                → Button, Card, Input, Badge, Modal
    layout/            → PublicNav, ParticipantNav, AdminNav, Footer
  lib/
    supabase/          → client.ts (browser), server.ts (server + service role)
    auth/              → getSession, getUser, getProfile, requireAuth, requireRole, requireAdmin
    utils/             → cn() class merge helper
  types/
    index.ts           → TypeScript interfaces mirroring every DB table
    supabase.ts        → Generated-style Database type for Supabase client generics
  middleware.ts         → Route protection: /participant/* needs login, /admin/* needs admin role
supabase/
  schema.sql            → Full schema + RLS policies — run once against your project
```

## How roles work

There is one `role` field on the `profiles` table: `'participant'` (default) or `'admin'`.

**All** role/permission checks go through `lib/auth` — never scattered inline across pages. The middleware at `src/middleware.ts` enforces routing-level protection; Supabase RLS enforces it at the database level.

**Setting the first admins (Ram & Kenzo):** After creating your accounts via the registration page, go to the Supabase Table Editor, find your rows in `profiles`, and change `role` to `'admin'`. After that, new admins are added through the Admin UI (`/admin/admins`) — nothing is hardcoded to specific people.

## Supabase setup

1. Go to supabase.com → New project → pick a name and region
2. Once it's created, go to **Project Settings → API**
3. Copy the **Project URL**, **anon / public key**, and **service_role key** into `.env.local`
4. Go to **SQL Editor**, paste `supabase/schema.sql`, and click Run

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init              # if not already a git repo
git add .
git commit -m "initial commit"
gh repo create emis-entrepreneurship --private --source=. --push
# or: create on github.com, then git remote add origin <url> && git push -u origin main
```

### 2. Connect to Vercel

1. Go to vercel.com → **Add New Project** → Import your GitHub repo
2. Framework preset: **Next.js** (auto-detected)
3. Click **Deploy** — the first build will fail because env vars aren't set yet

### 3. Add environment variables

In Vercel → Project → **Settings → Environment Variables**, add:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-only) |
| `NEXT_PUBLIC_SITE_URL` | **The Vercel production URL** (e.g. `https://emis-entrepreneurship.vercel.app`) |

> **Important:** `NEXT_PUBLIC_SITE_URL` should be set to the real Vercel URL — Vercel assigns it after the first deploy. Update this variable once you know your domain.

### 4. Redeploy

After adding env vars, go to **Deployments** and click **Redeploy** on the latest deployment.

### 5. Custom domain (optional)

In Vercel → Project → **Settings → Domains**, add your custom domain and follow the DNS instructions. Update `NEXT_PUBLIC_SITE_URL` to the new domain and redeploy.

---

## Future Features (v2+)

All of these have an obvious extension point in the codebase — they didn't ship in v1 to keep scope manageable.

| Feature | Where to plug in |
|---|---|
| Points / badges | `profiles` table (add `points int default 0`); surface on `/participant/profile` and `/admin/participants` |
| Certificates | New `certificates` table linked to `submissions`; generate in admin |
| Team formation UI | `profiles.team_id` FK (commented in schema); new `/participant/team` page |
| Peer voting | New `votes` table linked to `submissions`; phase after pitch day |
| Email notifications | Supabase Edge Functions; trigger on new announcement or submission feedback |
| Analytics dashboard | Aggregate queries on existing tables; new `/admin/analytics` page |
| Event waitlists | `events.waitlist_enabled` column (commented in schema); new `waitlist_entries` table |
| Resources library | New `resources` table; `/participant/resources` and `/admin/resources` pages |
| Real-time private chat | Supabase Realtime channels; replaces the current announcement-comment discussion model |
| File uploads on submissions | `submissions.attachment_url` (commented in schema); wire up Supabase Storage bucket |
| Profile picture uploads | `profiles.profile_picture_url` is already in the schema; wire up Storage bucket on the profile page |
