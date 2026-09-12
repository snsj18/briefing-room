-- public."role" : one row per auth user. Claude access = admin OR approve = true.
-- Table name is quoted because ROLE is a reserved word in Postgres.

create schema if not exists private;

create table if not exists public."role" (
  id bigint generated always as identity primary key,
  user_no uuid not null unique references auth.users (id) on delete cascade,
  email text not null default '',
  role text not null default 'member'
    check (role in ('member', 'admin')),
  approve boolean not null default false,
  created_at timestamptz not null default now(),
  modified_at timestamptz not null default now()
);

create index if not exists role_role_approve_idx
  on public."role" (role, approve);

alter table public."role" enable row level security;

revoke all on table public."role" from public;
revoke all on table public."role" from anon;
grant select, insert on table public."role" to authenticated;
grant all on table public."role" to service_role;

create or replace function private.touch_modified_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.modified_at = now();
  return new;
end;
$$;

drop trigger if exists role_touch_modified_at on public."role";
create trigger role_touch_modified_at
  before update on public."role"
  for each row
  execute function private.touch_modified_at();

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select r.role = 'admin'
      from public."role" r
      where r.user_no = auth.uid()
    ),
    false
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;
grant usage on schema private to authenticated;

drop policy if exists "role_select_own_or_admin" on public."role";
create policy "role_select_own_or_admin"
  on public."role" for select
  to authenticated
  using (user_no = auth.uid() or private.is_admin());

drop policy if exists "role_insert_own" on public."role";
create policy "role_insert_own"
  on public."role" for insert
  to authenticated
  with check (
    user_no = auth.uid()
    and role = 'member'
    and approve = false
  );

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public."role" (user_no, email, role, approve)
  values (
    new.id,
    coalesce(new.email, ''),
    'member',
    false
  )
  on conflict (user_no) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

insert into public."role" (user_no, email, role, approve)
select
  u.id,
  coalesce(u.email, ''),
  'member',
  false
from auth.users u
on conflict (user_no) do nothing;

create or replace function private.approve_role(target_user_no uuid, should_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not private.is_admin() then
    raise exception 'not allowed';
  end if;
  update public."role"
    set approve = should_approve
    where user_no = target_user_no
      and role = 'member';
end;
$$;

create or replace function public.approve_role(target_user_no uuid, should_approve boolean default true)
returns void
language sql
security invoker
set search_path = public, private
as $$
  select private.approve_role(target_user_no, should_approve);
$$;

revoke all on function public.approve_role(uuid, boolean) from public;
grant execute on function public.approve_role(uuid, boolean) to authenticated;
revoke all on function private.approve_role(uuid, boolean) from public;
grant execute on function private.approve_role(uuid, boolean) to authenticated;
