-- ============================================================
-- Address: private, so it sits in contact_details next to the phone.
-- ============================================================

-- profiles is readable by anyone for creatives, and RLS protects rows, not
-- columns, so a home address there would be public. contact_details is
-- owner-only. The address shares the row with the phone, so the future
-- "accepted booking" policy will reveal both to the other side; that is
-- intended, because a creative needs to know where the shoot is.
-- The existing table-level grants (select, insert, update) cover these.
alter table public.contact_details
  add column address_line text null check (char_length(address_line) <= 120),
  add column locality text null check (char_length(locality) <= 60),
  add column pincode text null check (pincode ~ '^[1-9][0-9]{5}$');

-- updated_at was only set on insert so far; keep it current on edits too.
create trigger contact_details_set_updated_at
  before update on public.contact_details
  for each row execute function public.set_updated_at();

-- ============================================================
-- user_settings: private app preferences, one row per user.
-- ============================================================

-- Existing users have no row; the app treats a missing row as the defaults.
-- preferred_contact and best_time will be shown to the other side of an
-- accepted booking through a policy in the bookings migration.
create table public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_contact text not null default 'whatsapp'
    check (preferred_contact in ('whatsapp', 'call', 'either')),
  best_time text not null default 'anytime'
    check (best_time in ('morning', 'afternoon', 'evening', 'anytime')),
  -- Checked against lib/cities.ts in zod; the list changes too often for a
  -- check constraint.
  default_browse_city text null check (char_length(default_browse_city) <= 40),
  updated_at timestamptz not null default now()
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

alter table public.user_settings enable row level security;

-- Owner only. anon gets no policy, and there is no delete: the row goes
-- away with the profile.
create policy user_settings_select_own on public.user_settings
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy user_settings_insert_own on public.user_settings
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy user_settings_update_own on public.user_settings
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.user_settings from anon, authenticated;
grant select, insert on public.user_settings to authenticated;
-- user_id is left out, so the app saves with select-then-insert-or-update,
-- not upsert.
grant update (preferred_contact, best_time, default_browse_city)
  on public.user_settings to authenticated;

-- ============================================================
-- Creative switches: public, so they live on creative_profiles.
-- ============================================================

-- Lets a busy creative stay visible in browse while pausing new requests.
alter table public.creative_profiles
  add column accepting_bookings boolean not null default true;

grant update (slug, bio, instagram, area, published, accepting_bookings)
  on public.creative_profiles to authenticated;

-- ============================================================
-- Avatars bucket
-- ============================================================

-- The portfolio bucket only lets creatives upload, but clients need avatars
-- too. Public so avatars load by URL; webp only because the app re-encodes
-- in the browser, which also strips GPS data from phone photos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/webp'])
on conflict (id) do nothing;

-- Files go in <user_id>/..., and only the owner may touch their folder.
-- Select only controls listing (public buckets serve files without it).
create policy avatar_files_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy avatar_files_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy avatar_files_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy avatar_files_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
