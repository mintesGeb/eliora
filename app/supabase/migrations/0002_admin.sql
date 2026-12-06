-- Eliora admin mode: run once in Supabase → SQL Editor → New query → Run. Safe to run again.
--
-- 1. Admins: who may change releases and manage parent accounts.
-- 2. content_status: release state of each story and song, set from the app's Admin screen.
--    Everyone can read it (the app needs it before sign-in); only admins can change it.
-- 3. Admin functions: list parent accounts, make or remove admins, delete an account.

-- 1. Admins --------------------------------------------------------------------------------
create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- The first admin (MG). The account must exist: sign in to the app once before running this.
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('Gebre.mintes@gmail.com')
on conflict (user_id) do nothing;

-- 2. Release state of stories and songs -----------------------------------------------------
create table if not exists public.content_status (
  item_id      text primary key,          -- 'story:01-david-and-goliath' or 'song:01-david-and-goliath'
  state        text not null check (state in ('available', 'comingSoon')),
  release_date text,                       -- shown on "Coming soon", e.g. 'Dec 24'
  updated_at   timestamptz not null default now(),
  updated_by   uuid references auth.users (id) on delete set null
);
alter table public.content_status enable row level security;

drop policy if exists "everyone reads content status" on public.content_status;
drop policy if exists "admins add content status"     on public.content_status;
drop policy if exists "admins change content status"  on public.content_status;
drop policy if exists "admins remove content status"  on public.content_status;
create policy "everyone reads content status" on public.content_status for select to anon, authenticated using (true);
create policy "admins add content status"     on public.content_status for insert to authenticated with check ((select public.is_admin()));
create policy "admins change content status"  on public.content_status for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins remove content status"  on public.content_status for delete to authenticated using ((select public.is_admin()));

grant select on public.content_status to anon, authenticated;
grant insert, update, delete on public.content_status to authenticated;

-- 3. Admin functions --------------------------------------------------------------------------
create or replace function public.admin_list_users()
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, is_admin boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, exists (select 1 from public.admins a where a.user_id = u.id)
    from auth.users u
    order by u.created_at desc;
end;
$$;

create or replace function public.admin_set_admin(target uuid, make boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  if target = auth.uid() and not make then raise exception 'you cannot remove your own admin role'; end if;
  if make then
    insert into public.admins (user_id) values (target) on conflict (user_id) do nothing;
  else
    delete from public.admins where user_id = target;
  end if;
end;
$$;

create or replace function public.admin_delete_user(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  if target = auth.uid() then raise exception 'use Delete my account for your own account'; end if;
  delete from auth.users where id = target;
end;
$$;

revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.admin_set_admin(uuid, boolean) from public, anon;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
