-- Class teachers, signatures and their limited access.
-- Run after schema.sql, school-schema.sql, staff-schema.sql and portal-schema.sql.
-- Safe to re-run.

-- ------------------------------------------------------------- signature fields
alter table public.staff add column if not exists signature_url text;

create table if not exists public.class_teachers (
  class_slug text primary key,
  staff_id uuid not null references public.staff (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.school_settings (
  id integer primary key,
  principal_signature_url text,
  updated_at timestamptz not null default now()
);

insert into public.school_settings (id) values (1)
on conflict (id) do nothing;

alter table public.class_teachers enable row level security;
alter table public.school_settings enable row level security;

drop policy if exists "class teachers read" on public.class_teachers;
create policy "class teachers read" on public.class_teachers
  for select to authenticated
  using (
    public.can_edit()
    or exists (
      select 1 from public.staff s
      where s.id = class_teachers.staff_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "class teachers managed" on public.class_teachers;
create policy "class teachers managed" on public.class_teachers
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

drop policy if exists "school settings managed" on public.school_settings;
create policy "school settings managed" on public.school_settings
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

-- ------------------------------------------------------------- helpers
-- True when the signed-in user is the class teacher for the given class.
-- Accepts a class name ("JSS 1") or slug ("jss-1").
create or replace function public.staff_class_teacher(klass text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff s
    join public.class_teachers ct on ct.staff_id = s.id
    where s.user_id = auth.uid()
      and ct.class_slug = lower(replace(trim(klass), ' ', '-'))
  );
$$;

-- Profile, subject assignments and class-teacher classes for the signed-in staff member.
create or replace function public.my_staff_profile()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'staff', to_jsonb(s) - 'user_id',
    'assignments', coalesce((
      select jsonb_agg(
        jsonb_build_object('id', ta.id, 'class_slug', ta.class_slug, 'subject', ta.subject)
        order by ta.class_slug, ta.subject
      )
      from public.teaching_assignments ta
      where ta.staff_id = s.id
    ), '[]'::jsonb),
    'class_teacher', coalesce((
      select jsonb_agg(ct.class_slug order by ct.class_slug)
      from public.class_teachers ct
      where ct.staff_id = s.id
    ), '[]'::jsonb)
  )
  from public.staff s
  where s.user_id = auth.uid()
  limit 1;
$$;

-- Signatures printed on the report sheet for a class.
create or replace function public.sheet_signatures(klass text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'principal_signature_url', (
      select principal_signature_url from public.school_settings where id = 1
    ),
    'class_teacher_name', (
      select s.full_name
      from public.class_teachers ct
      join public.staff s on s.id = ct.staff_id
      where ct.class_slug = lower(replace(trim(klass), ' ', '-'))
      limit 1
    ),
    'class_teacher_signature_url', (
      select s.signature_url
      from public.class_teachers ct
      join public.staff s on s.id = ct.staff_id
      where ct.class_slug = lower(replace(trim(klass), ' ', '-'))
      limit 1
    )
  );
$$;

-- A class teacher may only change the skills/behaviour ratings and their remark.
create or replace function public.class_teacher_save_review(
  result_uuid uuid,
  ratings_input jsonb,
  teacher_comment_input text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result_class text;
begin
  select class_id into result_class from public.results where id = result_uuid;
  if result_class is null then
    raise exception 'Result not found.';
  end if;
  if not (public.can_edit() or public.staff_class_teacher(result_class)) then
    raise exception 'You are not the class teacher for this class.';
  end if;

  update public.results
  set ratings = coalesce(ratings_input, '{}'::jsonb),
      teacher_comment = teacher_comment_input
  where id = result_uuid;
end;
$$;

-- Admin or the class teacher removes a student and their login account.
create or replace function public.remove_student(student_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  member public.students;
begin
  select * into member from public.students where id = student_uuid for update;
  if member is null then
    raise exception 'Student not found.';
  end if;
  if not (public.can_edit() or public.staff_class_teacher(member.class_id)) then
    raise exception 'You can only remove students in your class.';
  end if;

  delete from public.students where id = student_uuid;
  if member.user_id is not null then
    delete from auth.users where id = member.user_id;
  end if;
end;
$$;

-- ------------------------------------------------------------- access policies
drop policy if exists "students class teacher insert" on public.students;
create policy "students class teacher insert" on public.students
  for insert to authenticated
  with check (public.staff_class_teacher(class_id));

drop policy if exists "students class teacher update" on public.students;
create policy "students class teacher update" on public.students
  for update to authenticated
  using (public.staff_class_teacher(class_id))
  with check (public.staff_class_teacher(class_id));

drop policy if exists "students class teacher delete" on public.students;
create policy "students class teacher delete" on public.students
  for delete to authenticated
  using (public.staff_class_teacher(class_id));

drop policy if exists "results class teacher read" on public.results;
create policy "results class teacher read" on public.results
  for select to authenticated
  using (public.staff_class_teacher(class_id));

-- Next admission number for the current year, based on every student record.
create or replace function public.next_admission_no()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select 'PIC/' || to_char(now(), 'YYYY') || '/' || lpad((
    coalesce(max(nullif(regexp_replace(admission_no, '^.*/', ''), '')::int), 0) + 1
  )::text, 3, '0')
  from public.students
  where admission_no ~ ('^PIC/' || to_char(now(), 'YYYY') || '/[0-9]+$');
$$;

-- ------------------------------------------------------------- grants
grant select, insert, update, delete on public.class_teachers to authenticated;
grant select, insert, update on public.school_settings to authenticated;

revoke all on function public.staff_class_teacher(text) from public;
grant execute on function public.staff_class_teacher(text) to authenticated;

revoke all on function public.sheet_signatures(text) from public;
grant execute on function public.sheet_signatures(text) to anon, authenticated;

revoke all on function public.class_teacher_save_review(uuid, jsonb, text) from public;
grant execute on function public.class_teacher_save_review(uuid, jsonb, text) to authenticated;

revoke all on function public.remove_student(uuid) from public;
grant execute on function public.remove_student(uuid) to authenticated;

revoke all on function public.next_admission_no() from public;
grant execute on function public.next_admission_no() to authenticated;

create index if not exists class_teachers_staff_idx on public.class_teachers (staff_id);
