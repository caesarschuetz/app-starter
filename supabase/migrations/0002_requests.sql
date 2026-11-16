-- Requests: a customer asks Place to handle a life event (new job, baby, renewal, move).
-- Additive only. Users can create and read their own rows; status changes are server-side.

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  event_id text not null,
  answers jsonb not null default '[]'::jsonb,
  price_usd integer not null check (price_usd >= 0),
  step_count integer not null check (step_count > 0),
  created_at timestamptz not null default now()
);

create index if not exists requests_user_id_idx on public.requests (user_id, created_at desc);

alter table public.requests enable row level security;

create policy "requests_select_own" on public.requests
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "requests_insert_own" on public.requests
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
