-- =============================================================================
-- FoodSetu Feature: Real-Time Donor <-> NGO Chat (donation_messages)
-- Run in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

create table if not exists public.donation_messages (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  sender_role text not null check (sender_role in ('donor', 'ngo', 'admin')),
  sender_name text not null,
  message text not null check (char_length(trim(message)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_donation_messages_donation_created
  on public.donation_messages (donation_id, created_at asc);

alter table public.donation_messages enable row level security;

-- Only the donation's donor, claiming NGO, target NGO, or admin can read messages
drop policy if exists "donation_messages_select_participants" on public.donation_messages;
create policy "donation_messages_select_participants"
  on public.donation_messages for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.donations d
      where d.id = donation_messages.donation_id
        and (
          d.donor_id = auth.uid()
          or d.claimed_by_id = auth.uid()
          or d.target_ngo_id = auth.uid()
        )
    )
  );

-- Only participants on that donation can send messages as themselves
drop policy if exists "donation_messages_insert_participants" on public.donation_messages;
create policy "donation_messages_insert_participants"
  on public.donation_messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and (
      public.is_admin()
      or exists (
        select 1 from public.donations d
        where d.id = donation_messages.donation_id
          and (
            d.donor_id = auth.uid()
            or d.claimed_by_id = auth.uid()
            or d.target_ngo_id = auth.uid()
          )
      )
    )
  );

-- Enable Supabase Realtime for live chat delivery
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'donation_messages'
  ) then
    alter publication supabase_realtime add table public.donation_messages;
  end if;
end;
$$;
