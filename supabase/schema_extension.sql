-- Extends the user-supplied schema (profiles, listings) with everything
-- the app needs. Column/table names you already have are left untouched.

-- ============================================================
-- profiles: add shop-facing fields
-- ============================================================
alter table public.profiles
  add column if not exists shop_name    text,
  add column if not exists location     text,
  add column if not exists whatsapp     text,
  add column if not exists phone        text,
  add column if not exists verified     boolean not null default false,
  add column if not exists suspended    boolean not null default false,
  add column if not exists onboarded    boolean not null default false,
  add column if not exists announcement text default '',
  add column if not exists open_time    text,
  add column if not exists close_time   text,
  add column if not exists open_days    text[],
  add column if not exists landmark     text,
  add column if not exists description  text;

-- ============================================================
-- listings: add missing columns
-- ============================================================
alter table public.listings
  add column if not exists specs      text,
  add column if not exists warranty   text,
  add column if not exists stock_qty  integer default 0,
  add column if not exists views      integer not null default 0;

-- ============================================================
-- new tables
-- ============================================================
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references public.profiles(id) on delete cascade,
  name        text,
  rating      integer not null check (rating between 1 and 5),
  text        text not null,
  created_at  timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.comments (
  id          uuid primary key default gen_random_uuid(),
  category    text not null,
  name        text,
  text        text not null,
  parent_id   uuid references public.comments(id) on delete cascade,
  created_at  timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references public.profiles(id) on delete cascade,
  status      text not null default 'open',
  created_at  timestamptz not null default timezone('utc'::text, now())
);

-- ============================================================
-- helper: is_admin() — uses profiles.role instead of a separate table
-- ============================================================
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================
-- RLS
-- ============================================================
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.reviews  enable row level security;
alter table public.comments enable row level security;
alter table public.reports  enable row level security;

-- profiles (shops)
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select
  using (suspended = false or id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert
  with check (id = auth.uid());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update
  using (id = auth.uid() or public.is_admin());

-- Owners can edit their own profile, but not verified/suspended/role —
-- only an admin can (RLS is row-level, not column-level, so this needs
-- a trigger).
create or replace function public.protect_profile_admin_fields() returns trigger
language plpgsql security definer as $$
begin
  if not public.is_admin() then
    new.verified  := old.verified;
    new.suspended := old.suspended;
    new.role      := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_admin_fields on public.profiles;
create trigger trg_protect_profile_admin_fields
  before update on public.profiles
  for each row execute function public.protect_profile_admin_fields();

-- listings
drop policy if exists "listings_select" on public.listings;
create policy "listings_select" on public.listings for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = listings.user_id
        and (p.suspended = false or p.id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "listings_write_own" on public.listings;
create policy "listings_write_own" on public.listings for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.increment_listing_views(listing_id uuid) returns void
language sql security definer as $$
  update public.listings set views = views + 1 where id = listing_id;
$$;
grant execute on function public.increment_listing_views(uuid) to anon, authenticated;

-- reviews — anonymous buyers can post, anyone can read, only admin deletes
drop policy if exists "reviews_select" on public.reviews;
create policy "reviews_select" on public.reviews for select using (true);
drop policy if exists "reviews_insert" on public.reviews;
create policy "reviews_insert" on public.reviews for insert with check (true);
drop policy if exists "reviews_delete_admin" on public.reviews;
create policy "reviews_delete_admin" on public.reviews for delete using (public.is_admin());

-- comments (site feedback)
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select using (true);
drop policy if exists "comments_insert" on public.comments;
create policy "comments_insert" on public.comments for insert with check (true);
drop policy if exists "comments_delete_admin" on public.comments;
create policy "comments_delete_admin" on public.comments for delete using (public.is_admin());

-- reports — anyone can file, only admin can see/resolve/dismiss
drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports for insert with check (true);
drop policy if exists "reports_select_admin" on public.reports;
create policy "reports_select_admin" on public.reports for select using (public.is_admin());
drop policy if exists "reports_update_admin" on public.reports;
create policy "reports_update_admin" on public.reports for update using (public.is_admin());
drop policy if exists "reports_delete_admin" on public.reports;
create policy "reports_delete_admin" on public.reports for delete using (public.is_admin());
