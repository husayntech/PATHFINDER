# Content platform setup (one-time)

The visual editor stores content in Supabase. Until the steps below are done,
the public site runs on the built-in defaults and no editing controls appear.

## 1. Create the schema

Supabase dashboard → **SQL Editor** → New query → paste all of
[`schema.sql`](./schema.sql) → **Run**.

This creates `profiles`, `site_settings`, `content`, `content_revisions`,
the RLS policies, and the public `site-images` storage bucket.

## 2. Create the administrator account

Dashboard → **Authentication** → **Users** → **Add user** → enter the school's
email and a strong password (tick "Auto confirm user").

Then promote that account in the SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'admin@example.com';
```

Every later sign-up starts as `viewer` and can do nothing. `editor` accounts
can draft content; only `admin` can publish, delete or restore revisions.

## 3. Add the keys to the site

Dashboard → **Settings** → **API**:

- **Project URL** → `VITE_SUPABASE_URL`
- **anon public** key → `VITE_SUPABASE_ANON_KEY`

Locally in `.env`, and in Vercel under Project → Settings → Environment
Variables (Production + Preview), then redeploy.

Never use the `service_role` key in the front end, and never commit the
database password. Permissions are enforced by RLS in Postgres, so the anon
key is safe to ship.
