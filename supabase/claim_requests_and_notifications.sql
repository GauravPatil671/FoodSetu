-- =============================================================================
-- FoodSetu Migration: claim_requests & notifications tables + RLS + Realtime
-- Run this script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. CLAIM REQUESTS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.claim_requests (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations(id) on delete cascade,
  ngo_id uuid not null references public.profiles(id) on delete cascade,
  requested_quantity integer not null check (requested_quantity > 0),
  note text,
  status text not null default 'Pending' check (
    status in ('Pending', 'Accepted', 'Rejected', 'Cancelled')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_claim_requests_donation on public.claim_requests (donation_id, created_at desc);
create index if not exists idx_claim_requests_ngo on public.claim_requests (ngo_id, created_at desc);
create index if not exists idx_claim_requests_status on public.claim_requests (status);

-- Prevent duplicate active Pending requests from the same NGO on the same donation
create unique index if not exists idx_claim_requests_unique_pending
  on public.claim_requests (donation_id, ngo_id)
  where (status = 'Pending');

-- -----------------------------------------------------------------------------
-- 2. NOTIFICATIONS TABLE
-- -----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('donor', 'ngo', 'admin')),
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications (recipient_id, created_at desc);
create index if not exists idx_notifications_unread on public.notifications (recipient_id, read) where (read = false);

-- -----------------------------------------------------------------------------
-- 3. AUTO-UPDATE updated_at ON claim_requests
-- -----------------------------------------------------------------------------
create or replace function public.set_claim_request_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_claim_requests_updated_at on public.claim_requests;
create trigger trg_claim_requests_updated_at
  before update on public.claim_requests
  for each row execute procedure public.set_claim_request_updated_at();

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- -----------------------------------------------------------------------------
alter table public.claim_requests enable row level security;
alter table public.notifications enable row level security;

-- CLAIM REQUESTS: NGOs see their own requests; Donors see requests on their donations; Admins see all
drop policy if exists "claim_requests_select_participants" on public.claim_requests;
create policy "claim_requests_select_participants"
  on public.claim_requests for select
  to authenticated
  using (
    ngo_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.donations d
      where d.id = claim_requests.donation_id
        and d.donor_id = auth.uid()
    )
  );

-- Only NGOs (or admin) can insert a Pending claim request for an Available donation
drop policy if exists "claim_requests_insert_ngo" on public.claim_requests;
create policy "claim_requests_insert_ngo"
  on public.claim_requests for insert
  to authenticated
  with check (
    ngo_id = auth.uid()
    and status = 'Pending'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type in ('ngo', 'admin')
    )
    and exists (
      select 1 from public.donations d
      where d.id = claim_requests.donation_id
        and d.status = 'Available'
    )
  );

-- NGO can cancel their own Pending request; Donor can accept/reject requests on their donation; Admin can manage
drop policy if exists "claim_requests_update_participants" on public.claim_requests;
create policy "claim_requests_update_participants"
  on public.claim_requests for update
  to authenticated
  using (
    public.is_admin()
    or (ngo_id = auth.uid() and status = 'Pending')
    or exists (
      select 1 from public.donations d
      where d.id = claim_requests.donation_id
        and d.donor_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or (ngo_id = auth.uid() and status = 'Cancelled')
    or (
      status in ('Accepted', 'Rejected')
      and exists (
        select 1 from public.donations d
        where d.id = claim_requests.donation_id
          and d.donor_id = auth.uid()
      )
    )
  );

-- NOTIFICATIONS: Users can only read and update (mark read) their own notifications
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (recipient_id = auth.uid() or public.is_admin());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (recipient_id = auth.uid() or public.is_admin())
  with check (recipient_id = auth.uid() or public.is_admin());

-- Only admins (and SECURITY DEFINER triggers/RPCs) may insert notifications directly
drop policy if exists "notifications_insert_authenticated" on public.notifications;
drop policy if exists "notifications_insert_admin_only" on public.notifications;
create policy "notifications_insert_admin_only"
  on public.notifications for insert
  to authenticated
  with check (public.is_admin());

-- Auto-create notifications securely on claim_requests insert / reject
create or replace function public.notify_claim_request_events()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donation record;
  v_ngo_name text;
begin
  select id, donor_id, food_name, unit into v_donation
  from public.donations
  where id = new.donation_id;

  if not found then
    return new;
  end if;

  if tg_op = 'INSERT' and new.status = 'Pending' then
    select coalesce(organization_name, 'A partner NGO') into v_ngo_name
    from public.profiles
    where id = new.ngo_id;

    insert into public.notifications (recipient_id, role, title, message)
    values
      (
        v_donation.donor_id,
        'donor',
        'New Claim Request',
        format('%s requested %s %s of %s.', v_ngo_name, new.requested_quantity, v_donation.unit, v_donation.food_name)
      ),
      (
        new.ngo_id,
        'ngo',
        'Claim Request Sent',
        format('Requested %s %s of %s.', new.requested_quantity, v_donation.unit, v_donation.food_name)
      );
  elsif tg_op = 'UPDATE' and old.status = 'Pending' and new.status = 'Rejected' then
    -- accept_claim_request() already inserts notifications for competing rejections
    if current_setting('foodsetu.skip_reject_notif', true) is distinct from 'on' then
      insert into public.notifications (recipient_id, role, title, message)
      values (
        new.ngo_id,
        'ngo',
        'Claim Request Declined',
        format('Your request for %s was declined by the donor.', v_donation.food_name)
      );
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_claim_request_notify on public.claim_requests;
create trigger trg_claim_request_notify
  after insert or update on public.claim_requests
  for each row execute procedure public.notify_claim_request_events();

-- -----------------------------------------------------------------------------
-- 5. ATOMIC RPC: ACCEPT CLAIM REQUEST
--    Atomically accepts the target request, rejects competing Pending requests,
--    claims the donation, and sends notifications to affected NGOs.
-- -----------------------------------------------------------------------------
create or replace function public.accept_claim_request(p_request_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req record;
  v_donation record;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_req
  from public.claim_requests
  where id = p_request_id
  for update;

  if not found or v_req.status <> 'Pending' then
    return false;
  end if;

  select * into v_donation
  from public.donations
  where id = v_req.donation_id
  for update;

  if not found then
    return false;
  end if;

  if v_donation.donor_id <> auth.uid() and not public.is_admin() then
    raise exception 'Only the donation owner can accept claim requests';
  end if;

  if v_donation.status <> 'Available' then
    return false;
  end if;

  -- Accept the selected request
  update public.claim_requests
  set status = 'Accepted', updated_at = now()
  where id = p_request_id;

  -- Reject all other competing pending requests and notify those NGOs
  insert into public.notifications (recipient_id, role, title, message)
  select
    cr.ngo_id,
    'ngo',
    'Claim Request Declined',
    format('Another NGO was selected for %s.', v_donation.food_name)
  from public.claim_requests cr
  where cr.donation_id = v_req.donation_id
    and cr.id <> p_request_id
    and cr.status = 'Pending';

  perform set_config('foodsetu.skip_reject_notif', 'on', true);

  update public.claim_requests
  set status = 'Rejected', updated_at = now()
  where donation_id = v_req.donation_id
    and id <> p_request_id
    and status = 'Pending';

  -- Mark the donation as Claimed by the accepted NGO
  update public.donations
  set
    status = 'Claimed',
    claimed_by_id = v_req.ngo_id,
    claimed_at = now()
  where id = v_req.donation_id;

  -- Notify the accepted NGO
  insert into public.notifications (recipient_id, role, title, message)
  values (
    v_req.ngo_id,
    'ngo',
    'Claim Request Accepted',
    format('Your request for %s %s of %s was accepted! Please coordinate pickup.', v_req.requested_quantity, v_donation.unit, v_donation.food_name)
  );

  return true;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. REALTIME PUBLICATION
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'claim_requests'
  ) then
    alter publication supabase_realtime add table public.claim_requests;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;
