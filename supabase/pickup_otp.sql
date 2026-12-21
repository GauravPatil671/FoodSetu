-- =============================================================================
-- FoodSetu Feature: 4-Digit Pickup Handover OTP (pickup_otp)
-- Run in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

alter table public.donations
  add column if not exists pickup_otp text;

-- 1. Generate 4-digit OTP inside claim_donation()
create or replace function public.claim_donation(p_donation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_rows integer;
  caller_role text;
  v_otp text;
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

  v_otp := lpad((floor(random() * 9000 + 1000))::int::text, 4, '0');

  update public.donations
  set
    status = 'Claimed',
    claimed_by_id = auth.uid(),
    claimed_at = now(),
    pickup_otp = v_otp
  where id = p_donation_id
    and status = 'Available'
    and collection_deadline > now();

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

-- 2. Generate 4-digit OTP inside accept_claim_request()
create or replace function public.accept_claim_request(p_request_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req record;
  v_donation record;
  v_otp text;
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

  v_otp := lpad((floor(random() * 9000 + 1000))::int::text, 4, '0');

  update public.claim_requests
  set status = 'Accepted', updated_at = now()
  where id = p_request_id;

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

  update public.donations
  set
    status = 'Claimed',
    claimed_by_id = v_req.ngo_id,
    claimed_at = now(),
    pickup_otp = v_otp
  where id = v_req.donation_id;

  insert into public.notifications (recipient_id, role, title, message)
  values (
    v_req.ngo_id,
    'ngo',
    'Claim Request Accepted',
    format('Your request for %s %s of %s was accepted! Pickup OTP: %s', v_req.requested_quantity, v_donation.unit, v_donation.food_name, v_otp)
  );

  return true;
end;
$$;

-- 3. Generate 4-digit OTP inside respond_direct_offer()
create or replace function public.respond_direct_offer(
  p_donation_id uuid,
  p_accept boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donation record;
  v_ngo_name text;
  v_otp text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_donation
  from public.donations
  where id = p_donation_id
  for update;

  if not found or v_donation.status <> 'Available' then
    return false;
  end if;

  if v_donation.target_ngo_id is not null and v_donation.target_ngo_id <> auth.uid() then
    raise exception 'This direct offer was addressed to another NGO';
  end if;

  select coalesce(organization_name, 'Partner NGO') into v_ngo_name
  from public.profiles
  where id = auth.uid();

  if p_accept then
    v_otp := lpad((floor(random() * 9000 + 1000))::int::text, 4, '0');

    update public.donations
    set
      status = 'Reserved',
      claimed_by_id = auth.uid(),
      claimed_at = now(),
      pickup_otp = v_otp
    where id = p_donation_id;

    insert into public.notifications (recipient_id, role, title, message)
    values (
      v_donation.donor_id,
      'donor',
      'Direct Offer Accepted',
      format('%s accepted your direct donation offer for %s.', v_ngo_name, v_donation.food_name)
    );
  else
    update public.donations
    set status = 'Rejected'
    where id = p_donation_id;

    insert into public.notifications (recipient_id, role, title, message)
    values (
      v_donation.donor_id,
      'donor',
      'Direct Offer Declined',
      format('%s declined your direct donation offer for %s.', v_ngo_name, v_donation.food_name)
    );
  end if;

  return true;
end;
$$;

-- 4. RPC: VERIFY 4-DIGIT PICKUP HANDOVER OTP
create or replace function public.verify_pickup_handover(
  p_donation_id uuid,
  p_otp text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donation record;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_donation
  from public.donations
  where id = p_donation_id
  for update;

  if not found then
    raise exception 'Donation not found';
  end if;

  if v_donation.donor_id <> auth.uid() and not public.is_admin() then
    raise exception 'Only the donor can confirm pickup handover';
  end if;

  if v_donation.pickup_otp is not null and v_donation.pickup_otp <> trim(coalesce(p_otp, '')) then
    raise exception 'Invalid 4-digit pickup OTP. Please check the code with the NGO volunteer.';
  end if;

  update public.donations
  set
    status = 'Completed',
    collected_at = now(),
    completed_at = now()
  where id = p_donation_id;

  return true;
end;
$$;
