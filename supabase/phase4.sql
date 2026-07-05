-- ============================================================
-- Phase 4 additions — run in the Supabase SQL Editor
-- These are already appended to schema.sql for fresh setups.
-- ============================================================

-- Helper: find a profile ID by email (admin-only, used by the add-admin flow)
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

-- Storage: speakers bucket for guest speaker photos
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
