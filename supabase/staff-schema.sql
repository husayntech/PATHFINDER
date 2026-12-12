-- Staff records, class subjects and teaching assignments.
-- Safe to re-run: tables and policies are created only when missing.

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  roles text[] not null default '{}',
  phone text,
  email text,
  employment_type text not null default 'Full Staff',
  created_at timestamptz not null default now()
);

-- Existing installs used a single `role` column; migrate it to `roles`.
alter table public.staff add column if not exists roles text[] not null default '{}';
alter table public.staff add column if not exists employment_type text not null default 'Full Staff';

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'staff' and column_name = 'role'
  ) then
    execute 'update public.staff set roles = array[role] where role is not null and cardinality(roles) = 0';
    execute 'alter table public.staff drop column role';
  end if;
end
$$;

-- The school now calls the plain "Teacher" role "Subject Teacher".
update public.staff set roles = array_replace(roles, 'Teacher', 'Subject Teacher')
  where 'Teacher' = any(roles);

create table if not exists public.class_subjects (
  class_slug text not null,
  subject text not null,
  created_at timestamptz not null default now(),
  primary key (class_slug, subject)
);

create table if not exists public.teaching_assignments (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  class_slug text not null,
  subject text not null,
  created_at timestamptz not null default now(),
  unique (staff_id, class_slug, subject)
);

alter table public.staff enable row level security;
alter table public.class_subjects enable row level security;
alter table public.teaching_assignments enable row level security;

drop policy if exists "staff managed by staff" on public.staff;
create policy "staff managed by staff" on public.staff
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

drop policy if exists "class subjects readable" on public.class_subjects;
create policy "class subjects readable" on public.class_subjects
  for select to anon, authenticated
  using (true);

drop policy if exists "class subjects managed by staff" on public.class_subjects;
create policy "class subjects managed by staff" on public.class_subjects
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

drop policy if exists "assignments managed by staff" on public.teaching_assignments;
create policy "assignments managed by staff" on public.teaching_assignments
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

grant select, insert, update, delete on public.staff to authenticated;
grant select, insert, update, delete on public.class_subjects to authenticated;
grant select, insert, update, delete on public.teaching_assignments to authenticated;
grant select on public.class_subjects to anon;

create index if not exists staff_full_name_idx on public.staff (lower(full_name));
create index if not exists teaching_assignments_staff_idx on public.teaching_assignments (staff_id);
create index if not exists teaching_assignments_class_idx on public.teaching_assignments (class_slug);
