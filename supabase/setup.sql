-- Run once in Supabase → SQL Editor → New query → Run.

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  seat text not null check (char_length(seat) between 1 and 20),
  name text not null check (char_length(name) between 1 and 60),
  rating smallint check (rating between 1 and 5),
  opinion text not null check (char_length(opinion) between 1 and 2000)
);

alter table public.feedback enable row level security;

-- anyone with the form may only add feedback
drop policy if exists "anyone can add feedback" on public.feedback;
create policy "anyone can add feedback" on public.feedback
  for insert to anon with check (true);

-- only a signed-in admin may read it
drop policy if exists "admin can read feedback" on public.feedback;
create policy "admin can read feedback" on public.feedback
  for select to authenticated using (true);
