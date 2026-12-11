-- Admin / staff / student portals.
-- Adds staff login accounts, a 'staff' role, and row-level access that limits
-- a signed-in staff member to the classes they are assigned to.
-- Run after schema.sql, school-schema.sql and staff-schema.sql. Safe to re-run.

-- ------------------------------------------------------------- staff role
do $$
declare
  existing_constraint text;
begin
  select conname into existing_constraint
  from pg_constraint
  where conrelid = 'public.profiles'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%role%';

  if existing_constraint is not null then
    execute format('alter table public.profiles drop constraint %I', existing_constraint);
  end if;
end
$$;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('admin', 'editor', 'viewer', 'staff'));

-- Link a staff record to its login account.
alter table public.staff
  add column if not exists user_id uuid unique references auth.users (id) on delete set null;

create index if not exists staff_user_idx on public.staff (user_id);

-- ------------------------------------------------------------- helpers
-- True when the signed-in user teaches the given class. Accepts a class name
-- ("JSS 1") or slug ("jss-1").
create or replace function public.staff_teaches(klass text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff s
    join public.teaching_assignments ta on ta.staff_id = s.id
    where s.user_id = auth.uid()
      and ta.class_slug = lower(replace(trim(klass), ' ', '-'))
  );
$$;

-- Profile + assignments for the signed-in staff member.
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
    ), '[]'::jsonb)
  )
  from public.staff s
  where s.user_id = auth.uid()
  limit 1;
$$;

-- ------------------------------------------------------------- policies
-- Staff may read their own record; editors manage every record.
drop policy if exists "staff read own" on public.staff;
create policy "staff read own" on public.staff
  for select to authenticated
  using (user_id = auth.uid() or public.can_edit());

-- Staff may read their own assignments; editors manage every assignment.
drop policy if exists "assignments read own" on public.teaching_assignments;
create policy "assignments read own" on public.teaching_assignments
  for select to authenticated
  using (
    public.can_edit()
    or exists (
      select 1 from public.staff s
      where s.id = teaching_assignments.staff_id and s.user_id = auth.uid()
    )
  );

-- Students: their own record, editors, or staff teaching their class.
drop policy if exists "students self read" on public.students;
drop policy if exists "students read" on public.students;
create policy "students read" on public.students
  for select using (
    user_id = auth.uid()
    or public.can_edit()
    or public.staff_teaches(class_id)
  );

-- Results: students see published reports; staff see the classes they teach.
drop policy if exists "results read" on public.results;
create policy "results read" on public.results
  for select using (
    published
    or public.can_edit()
    or public.staff_teaches(class_id)
  );

-- ------------------------------------------------------------- staff accounts
-- Admin-only: creates a login for a staff record and returns the credentials.
create or replace function public.create_staff_account(
  staff_uuid uuid,
  portal_password text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  member public.staff;
  account_email text;
  password_plain text;
  new_user_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can create staff logins.';
  end if;

  select * into member from public.staff where id = staff_uuid for update;
  if member is null then
    raise exception 'Staff member not found.';
  end if;
  if member.user_id is not null then
    raise exception 'This staff member already has a login.';
  end if;

  account_email := lower(nullif(trim(member.email), ''));
  if account_email is null or position('@' in account_email) = 0 then
    account_email := 'staff.' || substr(replace(member.id::text, '-', ''), 1, 10) ||
      '@staff.pathfinders.local';
  end if;

  if exists (select 1 from auth.users where lower(email) = account_email) then
    raise exception 'An account already exists for %. Add a different email to the staff record first.', account_email;
  end if;

  password_plain := coalesce(
    nullif(trim(portal_password), ''),
    'PF' || lpad((floor(random() * 900000) + 100000)::text, 6, '0')
  );

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    created_at, updated_at, raw_app_meta_data, raw_user_meta_data
  ) values (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(), 'authenticated', 'authenticated', account_email,
    crypt(password_plain, gen_salt('bf')), now(),
    '', '', '', '',
    now(), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', member.full_name)
  )
  returning id into new_user_id;

  insert into auth.identities (
    provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    new_user_id::text, new_user_id,
    jsonb_build_object(
      'sub', new_user_id::text,
      'email', account_email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email', now(), now(), now()
  );

  update public.profiles
  set role = 'staff', full_name = member.full_name
  where id = new_user_id;

  update public.staff set user_id = new_user_id where id = member.id;

  return jsonb_build_object(
    'email', account_email,
    'tempPassword', password_plain,
    'fullName', member.full_name
  );
end;
$$;

-- Admin-only: removes a staff record and its login account.
create or replace function public.remove_staff(staff_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  linked_user uuid;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can remove staff.';
  end if;

  select user_id into linked_user from public.staff where id = staff_uuid;
  if linked_user is not null then
    delete from auth.users where id = linked_user;
  end if;

  delete from public.staff where id = staff_uuid;
end;
$$;

-- ------------------------------------------------------------- grants
revoke all on function public.my_staff_profile() from public;
grant execute on function public.my_staff_profile() to authenticated;

revoke all on function public.staff_teaches(text) from public;
grant execute on function public.staff_teaches(text) to authenticated;

revoke all on function public.create_staff_account(uuid, text) from public;
grant execute on function public.create_staff_account(uuid, text) to authenticated;

revoke all on function public.remove_staff(uuid) from public;
grant execute on function public.remove_staff(uuid) to authenticated;
