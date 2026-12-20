-- =============================================================================
-- FoodSetu PostgreSQL Schema (Supabase)
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE (extends auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  organization_name text not null,
  organization_type text not null default 'Food Establishment',
  email text not null unique,
  phone text not null default '',
  location text not null default '',
  account_type text not null default 'donor' check (account_type in ('donor', 'ngo', 'admin')),
  avatar_url text not null default '',
  joined_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. DONATIONS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.profiles(id) on delete cascade,
  food_name text not null,
  description text not null,
  category text not null check (
    category in ('Prepared Meals', 'Bakery', 'Fruits', 'Vegetables', 'Dairy', 'Other')
  ),
  quantity integer not null check (quantity > 0),
  unit text not null default 'Meals',
  prep_date date not null,
  prep_time time not null,
  pickup_location text not null,
  city_area text not null default 'Central Zone',
  collection_deadline timestamptz not null,
  image_url text not null default '/images/food-meals.jpg',
  status text not null default 'Available' check (status in ('Available', 'Claimed', 'Collected')),
  distance_km numeric(5, 2) not null default 2.5,
  dietary_notes text,
  packaging_type text,
  claimed_by_id uuid references public.profiles(id) on delete set null,
  claimed_at timestamptz,
  collected_at timestamptz,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. PARTNER NGOs TABLE (optional map/directory data)
-- -----------------------------------------------------------------------------
create table if not exists public.partner_ngos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization_type text not null,
  distance_km numeric(5, 2) not null default 0,
  address text not null,
  phone text not null,
  capacity_meals integer not null default 100,
  active_volunteers integer not null default 4,
  focus_area text not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. INDEXES
-- -----------------------------------------------------------------------------
create index if not exists idx_donations_status_created on public.donations (status, created_at desc);
create index if not exists idx_donations_donor on public.donations (donor_id);
create index if not exists idx_donations_claimed_by on public.donations (claimed_by_id);
create index if not exists idx_donations_category_area on public.donations (category, city_area);

-- -----------------------------------------------------------------------------
-- 5. HELPER FUNCTION: CHECK IF CURRENT USER IS ADMIN
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and account_type = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- 6. TRIGGER: AUTO-CREATE PROFILE ON AUTH SIGNUP
--    (Never lets self-signup assign 'admin' role.)
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'account_type', 'donor');
  if requested_role = 'ngo' then
    safe_role := 'ngo';
  else
    safe_role := 'donor';
  end if;

  insert into public.profiles (
    id,
    full_name,
    organization_name,
    organization_type,
    email,
    phone,
    location,
    account_type
  )
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'organization_name', ''), 'FoodSetu Member'),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'organization_type', ''),
      case when safe_role = 'ngo' then 'Recipient NGO / Trust' else 'Food Establishment' end
    ),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'location', ''),
    safe_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 7. ATOMIC RPC: CLAIM DONATION (prevents race conditions / double claims)
-- -----------------------------------------------------------------------------
create or replace function public.claim_donation(p_donation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows integer;
  caller_role text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select account_type into caller_role
  from public.profiles
  where id = auth.uid();

  if caller_role not in ('ngo', 'admin') then
    raise exception 'Only NGO organizations can claim donations';
  end if;

  update public.donations
  set
    status = 'Claimed',
    claimed_by_id = auth.uid(),
    claimed_at = now()
  where id = p_donation_id
    and status = 'Available';

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.donations enable row level security;
alter table public.partner_ngos enable row level security;

-- PROFILES
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      id = auth.uid()
      and account_type = (select p.account_type from public.profiles p where p.id = auth.uid())
    )
  );

-- DONATIONS
drop policy if exists "donations_select_visible" on public.donations;
create policy "donations_select_visible"
  on public.donations for select
  to authenticated
  using (
    status = 'Available'
    or donor_id = auth.uid()
    or claimed_by_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "donations_insert_donor" on public.donations;
create policy "donations_insert_donor"
  on public.donations for insert
  to authenticated
  with check (
    donor_id = auth.uid()
    and status = 'Available'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type in ('donor', 'admin')
    )
  );

drop policy if exists "donations_update_participants" on public.donations;
create policy "donations_update_participants"
  on public.donations for update
  to authenticated
  using (
    donor_id = auth.uid()
    or claimed_by_id = auth.uid()
    or public.is_admin()
  )
  with check (
    donor_id = auth.uid()
    or claimed_by_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "donations_delete_owner_or_admin" on public.donations;
create policy "donations_delete_owner_or_admin"
  on public.donations for delete
  to authenticated
  using (
    public.is_admin()
    or (donor_id = auth.uid() and status = 'Available')
  );

-- PARTNER NGOS (publicly readable for map/directory)
drop policy if exists "partner_ngos_select_all" on public.partner_ngos;
create policy "partner_ngos_select_all"
  on public.partner_ngos for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 9. REALTIME PUBLICATION
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'donations'
  ) then
    alter publication supabase_realtime add table public.donations;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 10. STORAGE BUCKETS & POLICIES (food-images, avatars)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "food_images_public_read" on storage.objects;
create policy "food_images_public_read"
  on storage.objects for select
  using (bucket_id = 'food-images');

drop policy if exists "food_images_auth_upload" on storage.objects;
create policy "food_images_auth_upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'food-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_auth_upload" on storage.objects;
create policy "avatars_auth_upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_auth_update" on storage.objects;
create policy "avatars_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
