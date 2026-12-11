-- Pathfinders Islamic Model Schools — content platform schema
-- Run this in the Supabase SQL editor (once) on a fresh project.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.can_edit()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'editor')
  );
$$;

-- Every new auth user gets a profile; the first account must be promoted
-- to admin manually (see README), later accounts stay as 'viewer'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------ site settings
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  editing_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------------ content
-- One row per editable element. `published` is what visitors see, `draft`
-- holds unpublished work. Both are jsonb documents:
--   text/richtext -> { "value": "..." }
--   image         -> { "src": "...", "alt": "..." }
--   button        -> { "label": "...", "href": "...", "variant": "...", "visible": true }
--   section       -> { "visible": true, "background": "royal", "order": 3 }
create table if not exists public.content (
  key text primary key,
  section text not null default 'general',
  kind text not null check (kind in ('text', 'richtext', 'image', 'button', 'section')),
  label text,
  published jsonb,
  draft jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create index if not exists content_section_idx on public.content (section);

-- -------------------------------------------------------- content revisions
create table if not exists public.content_revisions (
  id bigint generated always as identity primary key,
  content_key text not null,
  value jsonb,
  action text not null check (action in ('draft', 'publish', 'restore', 'discard')),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id),
  created_by_email text
);

create index if not exists content_revisions_key_idx
  on public.content_revisions (content_key, created_at desc);

-- ------------------------------------------------------------------ triggers
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists content_touch_updated_at on public.content;
create trigger content_touch_updated_at
  before update on public.content
  for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.content enable row level security;
alter table public.content_revisions enable row level security;

-- profiles: a user may read their own row, admins read everyone
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- settings: only editors may read/write the editing switch
drop policy if exists "settings editor read" on public.site_settings;
create policy "settings editor read" on public.site_settings
  for select using (public.can_edit());

drop policy if exists "settings editor write" on public.site_settings;
create policy "settings editor write" on public.site_settings
  for update using (public.can_edit()) with check (public.can_edit());

-- content: anyone may read published documents, editors manage everything
drop policy if exists "content public read published" on public.content;
create policy "content public read published" on public.content
  for select using (published is not null);

drop policy if exists "content editor read all" on public.content;
create policy "content editor read all" on public.content
  for select using (public.can_edit());

drop policy if exists "content editor insert" on public.content;
create policy "content editor insert" on public.content
  for insert with check (public.can_edit() and kind in ('text', 'richtext', 'image', 'button', 'section'));

drop policy if exists "content editor update" on public.content;
create policy "content editor update" on public.content
  for update using (public.can_edit()) with check (public.can_edit());

drop policy if exists "content editor delete" on public.content;
create policy "content editor delete" on public.content
  for delete using (public.is_admin());

-- revisions: editors append their own, admins read history
drop policy if exists "revisions editor insert" on public.content_revisions;
create policy "revisions editor insert" on public.content_revisions
  for insert with check (public.can_edit() and created_by = auth.uid());

drop policy if exists "revisions admin read" on public.content_revisions;
create policy "revisions admin read" on public.content_revisions
  for select using (public.is_admin());

-- ------------------------------------------------------------- image storage
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "site images public read" on storage.objects;
create policy "site images public read" on storage.objects
  for select using (bucket_id = 'site-images');

drop policy if exists "site images editor write" on storage.objects;
create policy "site images editor write" on storage.objects
  for insert with check (bucket_id = 'site-images' and public.can_edit());

drop policy if exists "site images editor update" on storage.objects;
create policy "site images editor update" on storage.objects
  for update using (bucket_id = 'site-images' and public.can_edit());

drop policy if exists "site images editor delete" on storage.objects;
create policy "site images editor delete" on storage.objects
  for delete using (bucket_id = 'site-images' and public.can_edit());
