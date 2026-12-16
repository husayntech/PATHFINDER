# Content platform setup (one-time)

The visual editor stores content in Supabase. Until the steps below are done,
the public site runs on the built-in defaults and no editing controls appear.

## 1. Create the schema

Supabase dashboard → **SQL Editor** → New query → paste all of
[`schema.sql`](./schema.sql) → **Run**.

This creates `profiles`, `site_settings`, `content`, `content_revisions`,
the RLS policies, and the public `site-images` storage bucket.

## 2. Create the school management schema

With `schema.sql` applied, run [`school-schema.sql`](./school-schema.sql) the same
way. It creates `applications`, `students`, `results`, `quizzes`, `quiz_questions`
and `quiz_attempts`, plus the RPCs used by the public results lookup, CBT grading,
application status checker and student onboarding.

Approving an application creates a confirmed Supabase Auth user and links it to the
new student record. The temporary password is shown once in the admin dashboard.

## 3. Create the staff schema

Run [`staff-schema.sql`](./staff-schema.sql) next. It creates `staff`,
`class_subjects` and `teaching_assignments`, the tables behind the **Staff**,
**Classes** and **Assignment** admin sections.

## 4. Create the portal schema

Run [`portal-schema.sql`](./portal-schema.sql) next. It adds the `staff` role,
links staff records to login accounts, and limits a signed-in staff member to
the classes in `teaching_assignments`. It also adds the admin-only
`create_staff_account()` and `remove_staff()` functions used by the Staff panel,
and `my_staff_profile()` used by the staff portal.

## 5. Create the class teacher schema

Run [`class-teacher-schema.sql`](./class-teacher-schema.sql) next. It adds
class teacher assignments, signature fields for staff and the principal, and
the policies that let a class teacher manage only their own class: add or
remove students, view results, and edit only skills/behaviour and their
remark.

## 6. Create the fees schema

Run [`fees-schema.sql`](./fees-schema.sql) next. It creates `fee_items` and
`fee_payments` plus the policies that let students read their own payments.
Payments are written only by the serverless `/api/verify-payment` endpoint with
the service role, after Paystack confirms the charge — no browser call can mark
a fee as paid.

## 7. Create the subjects schema

Run [`subjects-schema.sql`](./subjects-schema.sql) next. It adds `position`,
`textbook` and `price` to `class_subjects` and fills the place of existing
rows. It does not delete or replace any subject you already added. The new
order, textbook and price are used by the **Subjects** admin section.

## 8. Create the administrator account

Dashboard → **Authentication** → **Users** → **Add user** → enter the school's
email and a strong password (tick "Auto confirm user").

Then promote that account in the SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'admin@example.com';
```

Every later sign-up starts as `viewer` and can do nothing. `editor` accounts
can draft content; only `admin` can publish, delete or restore revisions. Staff
logins are created from **Dashboard → Staff → Create login**, which sets the
`staff` role and returns a one-time temporary password.

## 9. Add the keys to the site

Dashboard → **Settings** → **API**:

- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** key → `VITE_SUPABASE_ANON_KEY`
- Paystack **public** key → `VITE_PAYSTACK_PUBLIC_KEY` (optional; enables the
  student "Pay now" button)

For card payments also add **server-only** environment variables in Vercel:
`PAYSTACK_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Never prefix these with
`VITE_`.

Locally in `.env`, and in Vercel under Project → Settings → Environment
Variables (Production + Preview), then redeploy.

Never use the `service_role` key in the front end, and never commit the
database password. Permissions are enforced by RLS in Postgres, so the anon
key is safe to ship.
