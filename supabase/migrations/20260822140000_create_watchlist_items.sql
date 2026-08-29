-- Cross-device watchlist for logged-in users (RLS: own rows only)
create table if not exists public.watchlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ticker text not null,
  name text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, ticker)
);

alter table public.watchlist_items enable row level security;

create policy "watchlist_select_own"
  on public.watchlist_items for select
  to authenticated
  using (auth.uid() = user_id);

create policy "watchlist_insert_own"
  on public.watchlist_items for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "watchlist_update_own"
  on public.watchlist_items for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "watchlist_delete_own"
  on public.watchlist_items for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists watchlist_items_user_id_created_at_idx
  on public.watchlist_items (user_id, created_at desc);
