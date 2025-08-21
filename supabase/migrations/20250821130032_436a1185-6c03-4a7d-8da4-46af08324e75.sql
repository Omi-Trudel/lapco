-- 1) Create auction_participants table to map users to auctions (participants)
create table if not exists public.auction_participants (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  bidder_id uuid references public.bidders(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (auction_id, user_id)
);

-- Enable RLS on the new table
alter table public.auction_participants enable row level security;

-- Clean up any existing policies with the same names before (re)creating
drop policy if exists "Admins can manage auction_participants" on public.auction_participants;
drop policy if exists "Users can view their auction participation" on public.auction_participants;
drop policy if exists "Auction owners can view participants" on public.auction_participants;

-- Policies for auction_participants
create policy "Admins can manage auction_participants"
  on public.auction_participants
  for all
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Users can view their auction participation"
  on public.auction_participants
  for select
  using (auth.uid() = user_id);

create policy "Auction owners can view participants"
  on public.auction_participants
  for select
  using (exists (
    select 1 from public.auctions a
    where a.id = auction_participants.auction_id
      and a.created_by = auth.uid()
  ));

-- Helpful index for permission checks and lookups
create index if not exists idx_auction_participants_auction_user
  on public.auction_participants (auction_id, user_id);

-- 2) Tighten bids SELECT access
-- Drop overly permissive public read policy if it exists
drop policy if exists "Allow public read access to bids" on public.bids;

-- Drop any existing policies we are about to (re)create to avoid duplicates
drop policy if exists "Admins can view all bids" on public.bids;
drop policy if exists "Auction owners can view bids" on public.bids;
drop policy if exists "Participants can view bids for their auctions" on public.bids;

-- Allow admins to view all bids
create policy "Admins can view all bids"
  on public.bids
  for select
  using (public.has_role(auth.uid(), 'admin'));

-- Allow auction owners (organizers) to view bids for their auctions
create policy "Auction owners can view bids"
  on public.bids
  for select
  using (exists (
    select 1 from public.auctions a
    where a.id = public.bids.auction_id
      and a.created_by = auth.uid()
  ));

-- Allow authenticated participants to view bids for auctions they participate in
create policy "Participants can view bids for their auctions"
  on public.bids
  for select
  using (exists (
    select 1 from public.auction_participants ap
    where ap.auction_id = public.bids.auction_id
      and ap.user_id = auth.uid()
  ));

-- Keep existing INSERT policy intact (auth users can insert), no changes needed here
-- Note: No changes to UPDATE/DELETE which remain disallowed by absence of policies.
