-- =============================================================================
-- FoodSetu P1 Migration:
--   Direct NGO offers, 2-step handover (Picked Up -> Completed), & feedback
-- Run in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. EXTEND public.donations FOR DIRECT OFFERS, HANDOVER, & FEEDBACK
-- -----------------------------------------------------------------------------
alter table public.donations
  add column if not exists target_ngo_id uuid references public.profiles(id) on delete set null,
  add column if not exists target_ngo_name text,
  add column if not exists picked_up_at timestamptz,
  add column if not exists completed_at timestamptz,
  add column if not exists donor_feedback text,
  add column if not exists ngo_feedback text;

alter table public.donations drop constraint if exists donations_status_check;
alter table public.donations
  add constraint donations_status_check check (
    status in (
      'Available',
      'Pending',
      'Reserved',
      'Picked Up',
      'Completed',
      'Rejected',
      'Expired',
      'Claimed',
      'Collected'
    )
  );

create index if not exists idx_donations_target_ngo on public.donations (target_ngo_id);

-- -----------------------------------------------------------------------------
-- 2. RPC: RESPOND TO DIRECT NGO OFFER (accept / reject + notify donor)
-- -----------------------------------------------------------------------------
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
    update public.donations
    set
      status = 'Reserved',
      claimed_by_id = auth.uid(),
      claimed_at = now()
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

-- -----------------------------------------------------------------------------
-- 3. UPDATE donations UPDATE POLICY TO ALLOW NEW HANDOVER STATUSES
-- -----------------------------------------------------------------------------
drop policy if exists "donations_update_participants" on public.donations;
create policy "donations_update_participants"
  on public.donations for update
  to authenticated
  using (
    public.is_admin()
    or (donor_id = auth.uid() and status in ('Available', 'Claimed', 'Reserved', 'Picked Up', 'Completed', 'Collected'))
    or (claimed_by_id = auth.uid() and status in ('Claimed', 'Reserved', 'Picked Up', 'Completed', 'Collected'))
  )
  with check (
    public.is_admin()
    or (donor_id = auth.uid() and status in ('Available', 'Claimed', 'Reserved', 'Picked Up', 'Completed', 'Collected'))
    or (claimed_by_id = auth.uid() and status in ('Claimed', 'Reserved', 'Picked Up', 'Completed', 'Collected'))
  );
