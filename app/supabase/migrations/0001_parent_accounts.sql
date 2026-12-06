-- Eliora parent accounts: run once in Supabase → SQL Editor → New query → Run.
-- Safe to run again.
--
-- Only parents have accounts (Supabase Auth, email one-time code). Nothing about children is
-- stored. Each parent can read and change only their own row (row-level security).

create table if not exists public.parent_settings (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  kid_settings  jsonb not null default '{}'::jsonb,  -- which stories, book pages, bedtime stop
  passcode_hash text,                                 -- Kid mode passcode, hashed on the device
  updated_at    timestamptz not null default now()
);

alter table public.parent_settings enable row level security;

drop policy if exists "parents read own settings"   on public.parent_settings;
drop policy if exists "parents insert own settings" on public.parent_settings;
drop policy if exists "parents update own settings" on public.parent_settings;
drop policy if exists "parents delete own settings" on public.parent_settings;
create policy "parents read own settings"   on public.parent_settings for select to authenticated using ((select auth.uid()) = user_id);
create policy "parents insert own settings" on public.parent_settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "parents update own settings" on public.parent_settings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "parents delete own settings" on public.parent_settings for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.parent_settings from anon;
grant select, insert, update, delete on public.parent_settings to authenticated;

-- "Delete my account" in the app (required by the App Store): removes the signed-in parent and,
-- through the cascade above, their settings.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
