-- Run after 001_intel_feed.sql
-- Allow authenticated users to create their own profile row (backup if auth trigger did not run).
-- Safe with RLS: only auth.uid() may insert a row where id = auth.uid().

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);
