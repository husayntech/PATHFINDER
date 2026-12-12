-- Pathfinders Islamic Model Schools — school management schema
-- Run once in the Supabase SQL editor, after supabase/schema.sql.
-- Adds: online applications, students, term results, CBT quizzes and attempts.

create extension if not exists pgcrypto;

-- --------------------------------------------------------------- applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  student_name text not null,
  dob date,
  gender text,
  class_applying text not null,
  parent_name text not null,
  parent_phone text not null,
  email text not null,
  address text,
  previous_school text,
  additional_info text,
  status text not null default 'Pending Verification'
    check (status in ('Pending Verification', 'Verified', 'Approved', 'Rejected')),
  admission_no text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------- students
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  admission_no text not null unique,
  full_name text not null,
  class_id text not null,
  gender text,
  photo_url text,
  dob date,
  email text,
  phone text,
  guardian_name text,
  guardian_phone text,
  status text not null default 'Active',
  application_id uuid references public.applications (id) on delete set null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------------- results
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  session text not null,
  term text not null,
  class_id text not null,
  subjects jsonb not null default '[]'::jsonb,
  average numeric(5, 2),
  position integer,
  total_students integer,
  time_present integer,
  time_absent integer,
  teacher_comment text,
  principal_comment text,
  ratings jsonb not null default '{}'::jsonb,
  next_term_begins text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, session, term)
);

-- --------------------------------------------------------------- quizzes
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  class_id text not null,
  subject text not null,
  title text not null,
  description text,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  prompt text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 5),
  explanation text,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  score integer not null default 0,
  total integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

-- Existing installs: add the skills/behaviour ratings to results.
alter table public.results
  add column if not exists ratings jsonb not null default '{}'::jsonb;
alter table public.results
  add column if not exists next_term_begins text;

create index if not exists applications_reference_idx on public.applications (upper(reference));
create index if not exists students_admission_idx on public.students (upper(admission_no));
create index if not exists results_student_idx on public.results (student_id, session, term);
create index if not exists quizzes_class_idx on public.quizzes (class_id, published);
create index if not exists questions_quiz_idx on public.quiz_questions (quiz_id, order_index);
create index if not exists attempts_student_idx on public.quiz_attempts (student_id, completed_at desc);

-- --------------------------------------------------------------- triggers
drop trigger if exists applications_touch_updated_at on public.applications;
create trigger applications_touch_updated_at
  before update on public.applications
  for each row execute function public.touch_updated_at();

drop trigger if exists results_touch_updated_at on public.results;
create trigger results_touch_updated_at
  before update on public.results
  for each row execute function public.touch_updated_at();

-- --------------------------------------------------------------- RLS
alter table public.applications enable row level security;
alter table public.students enable row level security;
alter table public.results enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;

-- Applications are written through the submit_application RPC and read by admins.
drop policy if exists "applications admin read" on public.applications;
create policy "applications admin read" on public.applications
  for select using (public.can_edit());

drop policy if exists "applications admin update" on public.applications;
create policy "applications admin update" on public.applications
  for update using (public.can_edit()) with check (public.can_edit());

-- Students: a student may read their own record; staff manage all.
drop policy if exists "students self read" on public.students;
create policy "students self read" on public.students
  for select using (user_id = auth.uid() or public.can_edit());

drop policy if exists "students staff write" on public.students;
create policy "students staff write" on public.students
  for insert with check (public.can_edit());

drop policy if exists "students staff update" on public.students;
create policy "students staff update" on public.students
  for update using (public.can_edit()) with check (public.can_edit());

drop policy if exists "students admin delete" on public.students;
create policy "students admin delete" on public.students
  for delete using (public.is_admin());

-- Results: only published reports are readable by students and the public;
-- staff can read drafts as well.
drop policy if exists "results read" on public.results;
create policy "results read" on public.results
  for select using (published or public.can_edit());

drop policy if exists "results staff write" on public.results;
create policy "results staff write" on public.results
  for insert with check (public.can_edit());

drop policy if exists "results staff update" on public.results;
create policy "results staff update" on public.results
  for update using (public.can_edit()) with check (public.can_edit());

drop policy if exists "results staff delete" on public.results;
create policy "results staff delete" on public.results
  for delete using (public.can_edit());

-- Quizzes: published quizzes are public; staff manage everything.
drop policy if exists "quizzes read" on public.quizzes;
create policy "quizzes read" on public.quizzes
  for select using (published or public.can_edit());

drop policy if exists "quizzes staff write" on public.quizzes;
create policy "quizzes staff write" on public.quizzes
  for insert with check (public.can_edit());

drop policy if exists "quizzes staff update" on public.quizzes;
create policy "quizzes staff update" on public.quizzes
  for update using (public.can_edit()) with check (public.can_edit());

drop policy if exists "quizzes staff delete" on public.quizzes;
create policy "quizzes staff delete" on public.quizzes
  for delete using (public.can_edit());

-- Questions (including answers) are staff-only; students receive them via RPC.
drop policy if exists "questions staff read" on public.quiz_questions;
create policy "questions staff read" on public.quiz_questions
  for select using (public.can_edit());

drop policy if exists "questions staff write" on public.quiz_questions;
create policy "questions staff write" on public.quiz_questions
  for insert with check (public.can_edit());

drop policy if exists "questions staff update" on public.quiz_questions;
create policy "questions staff update" on public.quiz_questions
  for update using (public.can_edit()) with check (public.can_edit());

drop policy if exists "questions staff delete" on public.quiz_questions;
create policy "questions staff delete" on public.quiz_questions
  for delete using (public.can_edit());

-- Attempts: a student sees their own history; staff see everything.
drop policy if exists "attempts read" on public.quiz_attempts;
create policy "attempts read" on public.quiz_attempts
  for select using (
    public.can_edit()
    or exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "attempts insert" on public.quiz_attempts;
create policy "attempts insert" on public.quiz_attempts
  for insert with check (
    public.can_edit()
    or exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id and s.user_id = auth.uid()
    )
  );

-- --------------------------------------------------------------- RPCs
-- Public application submission.
create or replace function public.submit_application(payload jsonb)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_reference text;
  student text := nullif(trim(payload ->> 'studentName'), '');
  parent text := nullif(trim(payload ->> 'parentName'), '');
  phone text := nullif(trim(payload ->> 'parentPhone'), '');
  applicant_email text := nullif(trim(payload ->> 'email'), '');
  klass text := nullif(trim(payload ->> 'classApplying'), '');
begin
  if student is null or parent is null or phone is null or applicant_email is null or klass is null then
    raise exception 'Please complete the required fields.';
  end if;
  if position('@' in applicant_email) = 0 then
    raise exception 'Please enter a valid email address.';
  end if;
  if klass not in ('JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3') then
    raise exception 'That class is not open for application.';
  end if;

  insert into public.applications (
    reference, student_name, dob, gender, class_applying, parent_name,
    parent_phone, email, address, previous_school, additional_info
  ) values (
    'PIC-' || to_char(now(), 'YYYY') || '-' ||
      upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
    student,
    nullif(payload ->> 'dob', '')::date,
    nullif(trim(payload ->> 'gender'), ''),
    klass,
    parent,
    phone,
    lower(applicant_email),
    nullif(trim(payload ->> 'address'), ''),
    nullif(trim(payload ->> 'previousSchool'), ''),
    nullif(trim(payload ->> 'additionalInfo'), '')
  )
  returning reference into new_reference;

  return new_reference;
end;
$$;

-- Public status check by reference number.
create or replace function public.application_status(reference_input text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select to_jsonb(t)
  from (
    select
      a.reference,
      a.student_name as "studentName",
      a.class_applying as "classApplying",
      a.status,
      a.admission_no as "admissionNo",
      a.created_at as "submittedAt",
      a.updated_at as "updatedAt"
    from public.applications a
    where upper(a.reference) = upper(trim(reference_input))
    limit 1
  ) t;
$$;

-- Public result lookup by admission number, optionally filtered by session/term.
create or replace function public.find_result(
  admission_input text,
  session_input text default null,
  term_input text default null
)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'student', jsonb_build_object(
      'fullName', s.full_name,
      'admissionNo', s.admission_no,
      'classId', s.class_id,
      'gender', s.gender,
      'photoUrl', s.photo_url
    ),
    'result', to_jsonb(r) - 'student_id'
  )
  from public.results r
  join public.students s on s.id = r.student_id
  where upper(replace(s.admission_no, ' ', '')) = upper(replace(trim(admission_input), ' ', ''))
    and r.published
    and (nullif(trim(session_input), '') is null or r.session = trim(session_input))
    and (nullif(trim(term_input), '') is null or r.term = trim(term_input))
  order by r.session desc, r.term desc, r.created_at desc
  limit 1;
$$;

-- Questions served to a quiz (answers withheld).
create or replace function public.quiz_payload(quiz_input uuid)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'quiz', jsonb_build_object(
      'id', q.id,
      'title', q.title,
      'subject', q.subject,
      'classId', q.class_id,
      'description', q.description,
      'durationMinutes', q.duration_minutes
    ),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', qq.id,
        'prompt', qq.prompt,
        'options', qq.options,
        'orderIndex', qq.order_index
      ) order by qq.order_index, qq.created_at)
      from public.quiz_questions qq
      where qq.quiz_id = q.id
    ), '[]'::jsonb)
  )
  from public.quizzes q
  where q.id = quiz_input and q.published;
$$;

-- Grades a submission, returns the review, and records the attempt when the
-- caller is a signed-in student.
create or replace function public.submit_quiz(quiz_input uuid, answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  total_questions integer;
  correct_answers integer;
  review jsonb;
  student_uuid uuid;
  saved boolean := false;
begin
  if not exists (select 1 from public.quizzes where id = quiz_input and published) then
    raise exception 'This quiz is not available.';
  end if;

  select count(*) into total_questions
  from public.quiz_questions where quiz_id = quiz_input;

  select count(*) into correct_answers
  from public.quiz_questions qq
  where qq.quiz_id = quiz_input
    and (answers ->> qq.id::text) ~ '^[0-9]+$'
    and (answers ->> qq.id::text)::int = qq.correct_index;

  select jsonb_agg(jsonb_build_object(
    'questionId', qq.id,
    'correctIndex', qq.correct_index,
    'chosenIndex', case
      when (answers ->> qq.id::text) ~ '^[0-9]+$' then (answers ->> qq.id::text)::int
      else null
    end,
    'explanation', qq.explanation
  ) order by qq.order_index, qq.created_at)
  into review
  from public.quiz_questions qq
  where qq.quiz_id = quiz_input;

  select id into student_uuid from public.students where user_id = auth.uid() limit 1;

  if student_uuid is not null then
    insert into public.quiz_attempts (quiz_id, student_id, score, total, answers)
    values (quiz_input, student_uuid, correct_answers, total_questions, answers);
    saved := true;
  end if;

  return jsonb_build_object(
    'score', correct_answers,
    'total', total_questions,
    'review', coalesce(review, '[]'::jsonb),
    'saved', saved
  );
end;
$$;

-- Admin approval: creates the student, the admission number and the portal login.
create or replace function public.approve_application(app_id uuid, portal_password text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  application public.applications;
  next_number text;
  sequence_number integer := 0;
  portal_email text;
  password_plain text;
  new_user_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can approve applications.';
  end if;

  select * into application from public.applications where id = app_id for update;
  if application is null then
    raise exception 'Application not found.';
  end if;
  if application.status = 'Approved' then
    raise exception 'This application has already been approved.';
  end if;

  loop
    sequence_number := sequence_number + 1;
    next_number := 'PIC/' || to_char(now(), 'YYYY') || '/' ||
      lpad(((select count(*) from public.students) + sequence_number)::text, 3, '0');
    exit when not exists (
      select 1 from public.students where admission_no = next_number
    );
  end loop;

  portal_email := lower(regexp_replace(next_number, '[^a-zA-Z0-9]', '', 'g')) ||
    '@students.pathfinders.local';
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
    gen_random_uuid(), 'authenticated', 'authenticated', portal_email,
    crypt(password_plain, gen_salt('bf')), now(),
    '', '', '', '',
    now(), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', application.student_name)
  )
  returning id into new_user_id;

  insert into auth.identities (
    provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    new_user_id::text, new_user_id,
    jsonb_build_object(
      'sub', new_user_id::text,
      'email', portal_email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email', now(), now(), now()
  );

  insert into public.students (
    user_id, admission_no, full_name, class_id, gender, dob, email,
    guardian_name, guardian_phone, application_id
  ) values (
    new_user_id, next_number, application.student_name, application.class_applying,
    application.gender, application.dob, application.email,
    application.parent_name, application.parent_phone, application.id
  );

  update public.applications
  set status = 'Approved', admission_no = next_number
  where id = application.id;

  return jsonb_build_object(
    'admissionNo', next_number,
    'portalEmail', portal_email,
    'tempPassword', password_plain,
    'studentName', application.student_name
  );
end;
$$;

-- --------------------------------------------------------------- grants
revoke all on function public.submit_application(jsonb) from public;
grant execute on function public.submit_application(jsonb) to anon, authenticated;

revoke all on function public.application_status(text) from public;
grant execute on function public.application_status(text) to anon, authenticated;

revoke all on function public.find_result(text, text, text) from public;
grant execute on function public.find_result(text, text, text) to anon, authenticated;

revoke all on function public.quiz_payload(uuid) from public;
grant execute on function public.quiz_payload(uuid) to anon, authenticated;

revoke all on function public.submit_quiz(uuid, jsonb) from public;
grant execute on function public.submit_quiz(uuid, jsonb) to anon, authenticated;

revoke all on function public.approve_application(uuid, text) from public;
grant execute on function public.approve_application(uuid, text) to authenticated;

-- Helpful for the REST API.
grant select on public.results to anon;
grant select on public.quizzes to anon;
