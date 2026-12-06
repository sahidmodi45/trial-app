-- ============================================================
-- Categories: the launch list grows beyond photo/video.
-- ============================================================

alter table public.creative_categories
  drop constraint creative_categories_category_check;

alter table public.creative_categories
  add constraint creative_categories_category_check check (category in (
    'photographer', 'videographer', 'editor', 'musician', 'dj', 'chef',
    'artist', 'fashion_designer', 'makeup_artist'
  ));

-- ============================================================
-- Creative extras: fast service and premium listings.
-- ============================================================

alter table public.creative_profiles
  -- "Available now" is a time window, not a switch, so a creative who
  -- forgets to turn it off doesn't keep getting urgent requests overnight.
  add column available_until timestamptz null,
  -- Extra charged for "as soon as possible" requests, as a percentage of
  -- the package price (dynamic pricing for last-minute bookings).
  add column asap_surcharge_pct integer not null default 0
    check (asap_surcharge_pct between 0 and 100),
  -- Premium listing, sold offline for now. Set by an admin in the SQL
  -- editor; there is deliberately no grant that lets a user set it.
  add column featured boolean not null default false;

create function public.clamp_available_until() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  -- A crafted request could otherwise mark someone available for years.
  if new.available_until is not null and new.available_until > now() + interval '12 hours' then
    new.available_until := now() + interval '12 hours';
  end if;
  return new;
end;
$$;

create trigger creative_profiles_clamp_available_until
  before insert or update of available_until on public.creative_profiles
  for each row execute function public.clamp_available_until();

-- Insert was granted on every column, which would let a new creative
-- insert featured = true. Narrow it to the columns the app writes.
revoke insert on public.creative_profiles from authenticated;
grant insert (user_id, slug, bio, instagram, area, published, accepting_bookings,
              available_until, asap_surcharge_pct)
  on public.creative_profiles to authenticated;
grant update (available_until, asap_surcharge_pct)
  on public.creative_profiles to authenticated;

-- ============================================================
-- Bookings
-- ============================================================

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  creative_id uuid not null references public.creative_profiles(user_id) on delete cascade,
  -- Packages can be edited or deleted later, so the booking keeps a copy
  -- of what was asked for and what it cost at the time.
  package_id uuid null references public.creative_packages(id) on delete set null,
  package_name text null check (char_length(package_name) <= 60),
  package_price integer null check (package_price >= 0),
  -- package_price plus the ASAP surcharge, if any.
  quoted_price integer null check (quoted_price >= 0),
  -- A custom request (no package) can carry the client's budget instead.
  budget integer null check (budget >= 0),
  urgency text not null check (urgency in ('asap', 'scheduled')),
  event_date date not null,
  start_time time null,
  city text not null check (char_length(city) between 2 and 40),
  -- A locality or venue name. The full address comes from contact_details
  -- once the booking is accepted.
  venue text not null check (char_length(venue) between 2 and 120),
  details text null check (char_length(details) <= 500),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  -- Optional reason given when declining or cancelling.
  status_note text null check (char_length(status_note) <= 200),
  responded_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (client_id <> creative_id),
  check (urgency = 'asap' or start_time is not null)
);

create index bookings_client_created_idx on public.bookings (client_id, created_at desc);
create index bookings_creative_created_idx on public.bookings (creative_id, created_at desc);

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

alter table public.bookings enable row level security;

-- Only the two people on a booking can see it.
create policy bookings_select_party on public.bookings
  for select to authenticated
  using (client_id = (select auth.uid()) or creative_id = (select auth.uid()));

-- No insert, update or delete grants: bookings are created by
-- request_booking and change only through set_booking_status, which check
-- every rule the UI shows.
revoke all on public.bookings from anon, authenticated;
grant select on public.bookings to authenticated;

-- Creates a booking request. security definer so it can read the package
-- price itself instead of trusting a price sent by the browser.
-- Errors are short codes the app turns into messages.
create function public.request_booking(
  p_creative_id uuid,
  p_package_id uuid,
  p_urgency text,
  p_event_date date,
  p_start_time time,
  p_city text,
  p_venue text,
  p_details text,
  p_budget integer
) returns uuid
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_creative public.creative_profiles%rowtype;
  v_package public.creative_packages%rowtype;
  v_date date := p_event_date;
  v_time time := p_start_time;
  v_quote integer;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid and role = 'client') then
    raise exception 'clients_only';
  end if;

  select * into v_creative from public.creative_profiles where user_id = p_creative_id;
  if not found or not v_creative.published then
    raise exception 'creative_unavailable';
  end if;
  if not v_creative.accepting_bookings then
    raise exception 'not_accepting';
  end if;

  if p_urgency = 'asap' then
    v_date := v_today;
    v_time := null;
  elsif p_urgency = 'scheduled' then
    if v_date is null or v_time is null then
      raise exception 'date_required';
    end if;
    if v_date < v_today or v_date > v_today + 365 then
      raise exception 'bad_date';
    end if;
  else
    raise exception 'bad_urgency';
  end if;

  if p_package_id is not null then
    select * into v_package from public.creative_packages
      where id = p_package_id and user_id = p_creative_id;
    if not found then
      raise exception 'package_not_found';
    end if;
    v_quote := v_package.price;
    if p_urgency = 'asap' and v_creative.asap_surcharge_pct > 0 then
      v_quote := v_package.price + ceil(v_package.price * v_creative.asap_surcharge_pct / 100.0)::integer;
    end if;
  end if;

  -- One open request per creative stops repeat taps and spam.
  if exists (
    select 1 from public.bookings
    where client_id = v_uid and creative_id = p_creative_id and status = 'pending'
  ) then
    raise exception 'duplicate_request';
  end if;
  if (select count(*) from public.bookings where client_id = v_uid and status = 'pending') >= 10 then
    raise exception 'too_many_pending';
  end if;

  insert into public.bookings (
    client_id, creative_id, package_id, package_name, package_price, quoted_price,
    budget, urgency, event_date, start_time, city, venue, details
  ) values (
    v_uid, p_creative_id, p_package_id, v_package.name, v_package.price, v_quote,
    case when p_package_id is null then p_budget end,
    p_urgency, v_date, v_time, p_city, p_venue, nullif(trim(p_details), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- The only way a booking's status changes. The creative accepts or
-- declines a pending booking; the client cancels a pending or accepted one.
create function public.set_booking_status(
  p_booking_id uuid,
  p_status text,
  p_note text default null
) returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_booking public.bookings%rowtype;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found or v_uid is null or v_uid not in (v_booking.client_id, v_booking.creative_id) then
    raise exception 'booking_not_found';
  end if;

  if v_uid = v_booking.creative_id and p_status in ('accepted', 'declined') then
    if v_booking.status <> 'pending' then
      raise exception 'not_pending';
    end if;
    if p_status = 'accepted' and v_booking.event_date < v_today then
      raise exception 'date_passed';
    end if;
  elsif v_uid = v_booking.client_id and p_status = 'cancelled' then
    if v_booking.status not in ('pending', 'accepted') then
      raise exception 'cannot_cancel';
    end if;
  else
    raise exception 'not_allowed';
  end if;

  update public.bookings
  set status = p_status,
      status_note = left(nullif(trim(p_note), ''), 200),
      responded_at = now()
  where id = p_booking_id;
end;
$$;

revoke all on function public.request_booking(uuid, uuid, text, date, time, text, text, text, integer) from public, anon;
revoke all on function public.set_booking_status(uuid, text, text) from public, anon;
grant execute on function public.request_booking(uuid, uuid, text, date, time, text, text, text, integer) to authenticated;
grant execute on function public.set_booking_status(uuid, text, text) to authenticated;

-- ============================================================
-- What the other side of a booking may see
-- ============================================================

-- A creative needs the name and photo of whoever sent a request, even
-- before accepting (clients are otherwise hidden).
create policy profiles_select_booking_party on public.profiles
  for select to authenticated
  using (exists (
    select 1 from public.bookings b
    where (b.client_id = profiles.id and b.creative_id = (select auth.uid()))
       or (b.creative_id = profiles.id and b.client_id = (select auth.uid()))
  ));

-- Phone, address and contact preferences only once a booking is ACCEPTED.
create policy contact_details_select_accepted_party on public.contact_details
  for select to authenticated
  using (exists (
    select 1 from public.bookings b
    where b.status = 'accepted'
      and ((b.client_id = contact_details.user_id and b.creative_id = (select auth.uid()))
        or (b.creative_id = contact_details.user_id and b.client_id = (select auth.uid())))
  ));

create policy user_settings_select_accepted_party on public.user_settings
  for select to authenticated
  using (exists (
    select 1 from public.bookings b
    where b.status = 'accepted'
      and ((b.client_id = user_settings.user_id and b.creative_id = (select auth.uid()))
        or (b.creative_id = user_settings.user_id and b.client_id = (select auth.uid())))
  ));

-- ============================================================
-- Reviews: one per accepted booking, written by the client.
-- ============================================================

create table public.reviews (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  creative_id uuid not null references public.creative_profiles(user_id) on delete cascade,
  client_id uuid not null references public.profiles(id) on delete cascade,
  -- "Riya S." copied at review time: client profiles are private, but a
  -- review needs a name next to it.
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 40),
  rating smallint not null check (rating between 1 and 5),
  comment text null check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reviews_creative_created_idx on public.reviews (creative_id, created_at desc);

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

alter table public.reviews enable row level security;

create policy reviews_select_published on public.reviews
  for select to anon, authenticated
  using (exists (
    select 1 from public.creative_profiles c
    where c.user_id = reviews.creative_id and c.published
  ));

create policy reviews_select_own on public.reviews
  for select to authenticated
  using (client_id = (select auth.uid()) or creative_id = (select auth.uid()));

-- Written only through submit_review, which checks the booking happened.
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;

create function public.submit_review(
  p_booking_id uuid,
  p_rating integer,
  p_comment text
) returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_booking public.bookings%rowtype;
  v_name text;
begin
  select * into v_booking from public.bookings where id = p_booking_id;
  if not found or v_uid is null or v_booking.client_id <> v_uid then
    raise exception 'booking_not_found';
  end if;
  if v_booking.status <> 'accepted' or v_booking.event_date > v_today then
    raise exception 'too_early';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'bad_rating';
  end if;

  select trim(split_part(full_name, ' ', 1)
         || coalesce(' ' || nullif(left(split_part(full_name, ' ', 2), 1), '') || '.', ''))
    into v_name
    from public.profiles where id = v_uid;

  insert into public.reviews (booking_id, creative_id, client_id, reviewer_name, rating, comment)
  values (p_booking_id, v_booking.creative_id, v_uid, left(v_name, 40), p_rating,
          left(nullif(trim(p_comment), ''), 500))
  on conflict (booking_id) do update
    set rating = excluded.rating, comment = excluded.comment;
end;
$$;

revoke all on function public.submit_review(uuid, integer, text) from public, anon;
grant execute on function public.submit_review(uuid, integer, text) to authenticated;

-- Average rating per creative for browse cards. security_invoker makes the
-- view obey the reviews policies of whoever reads it.
create view public.creative_ratings
  with (security_invoker = true)
as
  select creative_id,
         round(avg(rating), 1)::float8 as average,
         count(*)::integer as count
  from public.reviews
  group by creative_id;

revoke all on public.creative_ratings from anon, authenticated;
grant select on public.creative_ratings to anon, authenticated;

-- ============================================================
-- Saved creatives (a client's shortlist). Private to the owner.
-- ============================================================

create table public.saved_creatives (
  user_id uuid not null references public.profiles(id) on delete cascade,
  creative_id uuid not null references public.creative_profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, creative_id)
);

alter table public.saved_creatives enable row level security;

create policy saved_creatives_select_own on public.saved_creatives
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy saved_creatives_insert_own on public.saved_creatives
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy saved_creatives_delete_own on public.saved_creatives
  for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.saved_creatives from anon, authenticated;
grant select, insert, delete on public.saved_creatives to authenticated;
