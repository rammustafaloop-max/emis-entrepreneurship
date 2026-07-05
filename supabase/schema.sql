-- ============================================================
-- EMIS Entrepreneurship — Full Database Schema
-- Run this once against a fresh Supabase project.
-- ============================================================

-- ----------------------------------------------------------------
-- profiles (extends auth.users)
-- ----------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  full_name           text not null,
  role                text not null default 'participant' check (role in ('participant', 'admin')),
  cohort_year         int  not null,
  class_or_grade      text,
  profile_picture_url text,
  bio                 text,
  -- Future: team_id uuid references teams(id) — for team formation (v2)
  created_at          timestamptz not null default now()
);

-- Auto-create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, cohort_year, class_or_grade)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Unknown'),
    'participant',
    coalesce((new.raw_user_meta_data->>'cohort_year')::int, extract(year from now())::int),
    new.raw_user_meta_data->>'class_or_grade'
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------
-- announcements
-- ----------------------------------------------------------------
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  content    text not null,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  is_pinned  boolean not null default false,
  is_public  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- announcement_comments (discussion board)
-- ----------------------------------------------------------------
create table public.announcement_comments (
  id              uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  author_id       uuid not null references public.profiles(id) on delete cascade,
  content         text not null,
  created_at      timestamptz not null default now()
  -- Visible to all logged-in users and admins by default (deliberate: avoids private DM policy issues)
);

-- ----------------------------------------------------------------
-- events
-- ----------------------------------------------------------------
create table public.events (
  id                      uuid primary key default gen_random_uuid(),
  title                   text not null,
  description             text,
  event_type              text not null check (event_type in ('workshop','guest_speaker','deadline','pitch_day','other')),
  event_date              date not null,
  event_time              time,
  location                text,
  guest_speaker_name      text,
  guest_speaker_bio       text,
  guest_speaker_photo_url text,
  -- Future: waitlist_enabled boolean for event waitlists (v2)
  created_by              uuid not null references public.profiles(id) on delete cascade,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- roadmap_items
-- ----------------------------------------------------------------
create table public.roadmap_items (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  order_index int  not null,
  target_date date,
  status      text not null default 'upcoming' check (status in ('upcoming','in_progress','completed')),
  created_by  uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- submissions
-- ----------------------------------------------------------------
create table public.submissions (
  id            uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.profiles(id) on delete cascade,
  title          text not null,
  problem        text,
  solution       text,
  target_market  text,
  reflection     text,
  -- Future: attachment_url text — file upload support can attach here (v2)
  status         text not null default 'submitted' check (status in ('submitted','reviewed')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- participant_notes (admin notes/feedback on a participant)
-- ----------------------------------------------------------------
create table public.participant_notes (
  id             uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.profiles(id) on delete cascade,
  admin_id       uuid not null references public.profiles(id) on delete cascade,
  content        text not null,
  visibility     text not null default 'private' check (visibility in ('private','visible_to_participant')),
  created_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- contact_messages
-- ----------------------------------------------------------------
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  status     text not null default 'new' check (status in ('new','replied')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- handover_notes (admin-only, for leadership transitions)
-- ----------------------------------------------------------------
create table public.handover_notes (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles(id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- site_settings (key-value store)
-- ----------------------------------------------------------------
create table public.site_settings (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

-- Seed the welcome message
insert into public.site_settings (key, value)
values ('welcome_message', 'Welcome back, {name}!')
on conflict (key) do nothing;

-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================

alter table public.profiles           enable row level security;
alter table public.announcements      enable row level security;
alter table public.announcement_comments enable row level security;
alter table public.events             enable row level security;
alter table public.roadmap_items      enable row level security;
alter table public.submissions        enable row level security;
alter table public.participant_notes  enable row level security;
alter table public.contact_messages   enable row level security;
alter table public.handover_notes     enable row level security;
alter table public.site_settings      enable row level security;

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ----------------------------------------------------------------
-- profiles RLS
-- ----------------------------------------------------------------
create policy "Anyone can read profiles"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Admins can update any profile"
  on public.profiles for update using (public.is_admin());

-- ----------------------------------------------------------------
-- announcements RLS
-- ----------------------------------------------------------------
create policy "Public announcements are visible to everyone"
  on public.announcements for select
  using (is_public = true or auth.uid() is not null);

create policy "Admins can insert announcements"
  on public.announcements for insert with check (public.is_admin());

create policy "Admins can update announcements"
  on public.announcements for update using (public.is_admin());

create policy "Admins can delete announcements"
  on public.announcements for delete using (public.is_admin());

-- ----------------------------------------------------------------
-- announcement_comments RLS
-- ----------------------------------------------------------------
create policy "Logged-in users can read comments"
  on public.announcement_comments for select using (auth.uid() is not null);

create policy "Logged-in users can insert comments"
  on public.announcement_comments for insert with check (auth.uid() = author_id);

create policy "Authors and admins can delete comments"
  on public.announcement_comments for delete
  using (auth.uid() = author_id or public.is_admin());

-- ----------------------------------------------------------------
-- events RLS
-- ----------------------------------------------------------------
create policy "Everyone can read events"
  on public.events for select using (true);

create policy "Admins can insert events"
  on public.events for insert with check (public.is_admin());

create policy "Admins can update events"
  on public.events for update using (public.is_admin());

create policy "Admins can delete events"
  on public.events for delete using (public.is_admin());

-- ----------------------------------------------------------------
-- roadmap_items RLS
-- ----------------------------------------------------------------
create policy "Everyone can read roadmap items"
  on public.roadmap_items for select using (true);

create policy "Admins can insert roadmap items"
  on public.roadmap_items for insert with check (public.is_admin());

create policy "Admins can update roadmap items"
  on public.roadmap_items for update using (public.is_admin());

create policy "Admins can delete roadmap items"
  on public.roadmap_items for delete using (public.is_admin());

-- ----------------------------------------------------------------
-- submissions RLS
-- ----------------------------------------------------------------
create policy "Participants can read their own submissions"
  on public.submissions for select
  using (auth.uid() = participant_id or public.is_admin());

create policy "Participants can insert their own submissions"
  on public.submissions for insert with check (auth.uid() = participant_id);

create policy "Participants can update their own submissions"
  on public.submissions for update using (auth.uid() = participant_id);

create policy "Admins can update any submission"
  on public.submissions for update using (public.is_admin());

-- ----------------------------------------------------------------
-- participant_notes RLS
-- ----------------------------------------------------------------
create policy "Admins can read all notes"
  on public.participant_notes for select using (public.is_admin());

create policy "Participants can read notes visible to them"
  on public.participant_notes for select
  using (auth.uid() = participant_id and visibility = 'visible_to_participant');

create policy "Admins can insert notes"
  on public.participant_notes for insert with check (public.is_admin());

create policy "Admins can update notes"
  on public.participant_notes for update using (public.is_admin());

create policy "Admins can delete notes"
  on public.participant_notes for delete using (public.is_admin());

-- ----------------------------------------------------------------
-- contact_messages RLS
-- ----------------------------------------------------------------
create policy "Anyone can insert contact messages"
  on public.contact_messages for insert with check (true);

create policy "Admins can read contact messages"
  on public.contact_messages for select using (public.is_admin());

create policy "Admins can update contact messages"
  on public.contact_messages for update using (public.is_admin());

-- ----------------------------------------------------------------
-- handover_notes RLS
-- ----------------------------------------------------------------
create policy "Admins can read handover notes"
  on public.handover_notes for select using (public.is_admin());

create policy "Admins can insert handover notes"
  on public.handover_notes for insert with check (public.is_admin());

create policy "Admins can update handover notes"
  on public.handover_notes for update using (public.is_admin());

create policy "Admins can delete handover notes"
  on public.handover_notes for delete using (public.is_admin());

-- ----------------------------------------------------------------
-- site_settings RLS
-- ----------------------------------------------------------------
create policy "Everyone can read site settings"
  on public.site_settings for select using (true);

create policy "Admins can update site settings"
  on public.site_settings for update using (public.is_admin());

-- ================================================================
-- STORAGE — avatars bucket for profile pictures
-- ================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,  -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Avatars are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ================================================================
-- STORAGE — speakers bucket for guest speaker photos
-- ================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'speakers',
  'speakers',
  true,
  5242880,  -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Speaker photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'speakers');

create policy "Admins can upload speaker photos"
  on storage.objects for insert
  with check (bucket_id = 'speakers' and public.is_admin());

create policy "Admins can update speaker photos"
  on storage.objects for update
  using (bucket_id = 'speakers' and public.is_admin());

create policy "Admins can delete speaker photos"
  on storage.objects for delete
  using (bucket_id = 'speakers' and public.is_admin());

-- ================================================================
-- HELPERS — admin management
-- ================================================================

-- Find a profile ID by email address (admin-only, used by add-admin UI)
create or replace function public.get_profile_id_by_email(target_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  result_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can look up users by email';
  end if;
  select id into result_id from auth.users where email = target_email limit 1;
  return result_id;
end;
$$;
