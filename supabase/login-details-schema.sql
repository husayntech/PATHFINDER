-- Lets a signed-in staff member or student change their own login details.
-- Run after schema.sql, school-schema.sql, staff-schema.sql and portal-schema.sql.
-- Safe to re-run.

create or replace function public.update_my_login(
  p_email text default null,
  p_password text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions, pg_temp
as $$
declare
  me uuid := auth.uid();
  new_email text := nullif(lower(trim(p_email)), '');
  new_password text := nullif(p_password, '');
  staff_row public.staff;
  student_row public.students;
  current_email text;
  email_changed boolean := false;
begin
  if me is null then
    raise exception 'Please sign in first.';
  end if;

  select * into staff_row from public.staff where user_id = me limit 1;
  select * into student_row from public.students where user_id = me limit 1;

  if staff_row is null and student_row is null then
    raise exception 'Only staff and student accounts can change their login here.';
  end if;

  if new_email is null and new_password is null then
    raise exception 'Enter a new email or a new password.';
  end if;

  if new_email is not null and position('@' in new_email) = 0 then
    raise exception 'Please enter a valid email address.';
  end if;

  if new_password is not null and length(new_password) < 6 then
    raise exception 'Use a password with at least 6 characters.';
  end if;

  select email into current_email from auth.users where id = me;

  -- Staff sign in with their email, so the auth account email changes too.
  -- Students sign in with their admission number, so only the contact email changes.
  if new_email is not null and staff_row is not null and new_email <> lower(coalesce(current_email, '')) then
    if exists (select 1 from auth.users where lower(email) = new_email and id <> me) then
      raise exception 'That email is already used by another account.';
    end if;

    update auth.users
    set email = new_email,
        email_change = '',
        email_change_token_new = '',
        email_change_confirm_status = 0,
        updated_at = now()
    where id = me;

    update auth.identities
    set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(new_email)),
        updated_at = now()
    where user_id = me and provider = 'email';

    update public.profiles set email = new_email where id = me;
    update public.staff set email = new_email where id = staff_row.id;
    email_changed := true;
  end if;

  if new_email is not null and student_row is not null and new_email <> lower(coalesce(student_row.email, '')) then
    update public.students set email = new_email where id = student_row.id;
    email_changed := true;
  end if;

  if new_password is not null then
    update auth.users
    set encrypted_password = crypt(new_password, gen_salt('bf')),
        updated_at = now()
    where id = me;
  end if;

  return jsonb_build_object(
    'email', case when staff_row is not null then coalesce(new_email, current_email) else coalesce(new_email, student_row.email) end,
    'emailChanged', email_changed,
    'passwordChanged', new_password is not null
  );
end;
$$;

revoke all on function public.update_my_login(text, text) from public;
grant execute on function public.update_my_login(text, text) to authenticated;
