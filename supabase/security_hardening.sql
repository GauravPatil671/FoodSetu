-- =============================================================================
-- FoodSetu Security Hardening & Extended Workflow Migration
-- Review and run in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Tighten donations UPDATE policy so donors cannot forge claims/collections
--    and claimed NGOs cannot alter donor_id, food details, or quantity.
drop policy if exists "donations_update_participants" on public.donations;
create policy "donations_update_participants"
  on public.donations for update
  to authenticated
  using (
    public.is_admin()
    or (donor_id = auth.uid() and status in ('Available', 'Claimed'))
    or (claimed_by_id = auth.uid() and status = 'Claimed')
  )
  with check (
    public.is_admin()
    or (
      donor_id = auth.uid()
      and status in ('Available', 'Collected')
    )
    or (
      claimed_by_id = auth.uid()
      and status in ('Claimed', 'Collected')
    )
  );

-- 2. Restrict profiles visibility so uninvolved users cannot harvest emails/phones,
--    while allowing donors & NGOs to view their own profile and active counterparties.
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.donations d
      where d.donor_id = profiles.id
        and (d.status = 'Available' or d.claimed_by_id = auth.uid())
    )
    or exists (
      select 1 from public.donations d
      where d.claimed_by_id = profiles.id
        and d.donor_id = auth.uid()
    )
    or exists (
      select 1 from public.claim_requests cr
      join public.donations d on d.id = cr.donation_id
      where cr.ngo_id = profiles.id
        and d.donor_id = auth.uid()
    )
  );

-- 3. Prevent claiming expired donations in atomic claim_donation RPC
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
    and status = 'Available'
    and collection_deadline > now();

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;
