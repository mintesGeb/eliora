-- 0004: song favorites and playlists, kept with each parent's account.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.
-- parent_settings already lets each parent read and change only their own row.
alter table public.parent_settings add column if not exists playlists jsonb;
