-- Intel Feed schema (run in Supabase SQL editor or via CLI)

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  locale text not null default 'en',
  email_digest_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null,
  created_at timestamptz not null default now()
);

create index if not exists topics_user_id_idx on public.topics (user_id);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete set null,
  title text not null,
  summary text not null,
  source_url text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists articles_user_id_idx on public.articles (user_id);
create index if not exists articles_topic_id_idx on public.articles (topic_id);

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  sent_at timestamptz not null default now(),
  status text not null check (status in ('sent', 'failed'))
);

alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.articles enable row level security;
alter table public.email_logs enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "topics_select_own"
  on public.topics for select
  using (auth.uid() = user_id);

create policy "topics_insert_own"
  on public.topics for insert
  with check (auth.uid() = user_id);

create policy "topics_delete_own"
  on public.topics for delete
  using (auth.uid() = user_id);

create policy "articles_select_own"
  on public.articles for select
  using (auth.uid() = user_id);

create policy "articles_insert_own"
  on public.articles for insert
  with check (auth.uid() = user_id);

create policy "articles_delete_own"
  on public.articles for delete
  using (auth.uid() = user_id);

create policy "email_logs_select_own"
  on public.email_logs for select
  using (auth.uid() = user_id);

create policy "email_logs_insert_own"
  on public.email_logs for insert
  with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- If this fails in the SQL editor, try: execute procedure public.handle_new_user();
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
