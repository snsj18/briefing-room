-- Only needed if the app cannot see rows you added in Table Editor.
-- (Supabase often enables RLS with zero policies, so the website reads 0 rows.)

alter table public."role" disable row level security;
