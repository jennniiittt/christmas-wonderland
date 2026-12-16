-- Run once in a new Supabase project's SQL Editor.
-- Visitors can submit only; only the project owner can read the wishes.
create table public.christmas_wishes (
  id uuid primary key default gen_random_uuid(),
  nickname text check (nickname is null or char_length(btrim(nickname)) between 1 and 24),
  wish text not null check (char_length(btrim(wish)) between 1 and 80),
  language text not null check (language in ('en', 'ko')),
  created_at timestamptz not null default now()
);
alter table public.christmas_wishes enable row level security;
revoke all on public.christmas_wishes from public, anon, authenticated;
grant usage on schema public to anon;
grant insert (nickname, wish, language) on public.christmas_wishes to anon;
create policy "Visitors can send wishes" on public.christmas_wishes
  for insert to anon with check (true);
-- No select, update or delete grant/policy for visitors.
