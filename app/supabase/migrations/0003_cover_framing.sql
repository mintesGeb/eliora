-- 0003: where each story's picture sits in its frame, set from the app's Admin screen.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- story_id: the story's slug, e.g. '41-jesus-washes-feet'.
-- focus_y:  0 shows the top of the picture, 1 the bottom, 0.5 the middle.
-- Everyone can read it (the app needs it to draw covers); only admins can change it.

create table if not exists public.cover_framing (
  story_id   text primary key,
  focus_y    real not null check (focus_y >= 0 and focus_y <= 1),
  updated_at timestamptz not null default now()
);

alter table public.cover_framing enable row level security;

drop policy if exists "everyone reads cover framing" on public.cover_framing;
drop policy if exists "admins add cover framing"     on public.cover_framing;
drop policy if exists "admins change cover framing"  on public.cover_framing;
drop policy if exists "admins remove cover framing"  on public.cover_framing;
create policy "everyone reads cover framing" on public.cover_framing for select to anon, authenticated using (true);
create policy "admins add cover framing"     on public.cover_framing for insert to authenticated with check ((select public.is_admin()));
create policy "admins change cover framing"  on public.cover_framing for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins remove cover framing"  on public.cover_framing for delete to authenticated using ((select public.is_admin()));

grant select on public.cover_framing to anon, authenticated;
grant insert, update, delete on public.cover_framing to authenticated;
