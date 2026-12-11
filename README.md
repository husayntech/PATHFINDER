# Pathfinders Islamic Model Schools — Website

The public-facing website for **Pathfinders Islamic Model Schools**, Ilorin, Kwara State, Nigeria.

> _Building Knowledge. Nurturing Faith. Shaping Tomorrow._

Designed and built with React, Vite, Tailwind CSS and Supabase. The site presents the
college's academic programmes, Islamic upbringing, school life, news and admissions process,
and includes a complete school management suite: public result lookup, printable report
sheets, class pages, CBT practice quizzes, online admissions with tracking, and role-based
student and admin portals.

---

## Getting started

```bash
npm install
npm run dev       # local development at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # preview the production build
```

Node.js 18+ is required.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 (brand tokens in `tailwind.config.js`) |
| Routing | React Router 6 |
| Icons | Lucide React |
| Fonts | Fraunces (display) + Plus Jakarta Sans (UI) via Google Fonts |
| Backend | Supabase (Postgres, Auth, Storage, RLS) |
| Deployment | Vercel (`vercel.json` rewrites all routes to `index.html`) |

## Brand system

| Token | Value | Use |
| --- | --- | --- |
| `royal` | `#1A117A` | Primary background for every page section and surface |
| `royal-800` / `royal-900` | `#140D5E` / `#0E0942` | Alternating sections, mobile menu, footer |
| `academic` | `#2373AC` | Accent: CTAs, active states, icons, card borders and glows |
| White | `#FFFFFF` | Headings, nav links and primary text |
| `slate-300` / `slate-400` | Tailwind greys | Supporting copy and metadata |

The site uses a single dark indigo theme from navbar to footer. Light page
sections have been removed; cards use translucent white (`bg-white/[0.04]`) over
`#1A117A` with `#2373AC` borders and accents.

Reusable classes such as `.btn-primary`, `.btn-outline`, `.field`, `.eyebrow` and
`.container-x` live in `src/index.css`.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/about` | About Us, philosophy, vision & mission, values |
| `/academics` | Academic programmes, teaching approach, Islamic education |
| `/admissions` | Admission information and three-step process |
| `/apply` (also `/admissions/apply`) | Online application form |
| `/admissions/status` | Application status checker by reference number |
| `/results` | Public result lookup and printable A4 report sheet |
| `/classes` | Class pages for JSS 1–3 and SSS 1–2 |
| `/classes/:classId` | Subjects, study guidance and CBT practice quizzes |
| `/classes/:classId/quiz/:quizId` | Timed or self-paced CBT quiz with instant review |
| `/portal` | Student portal: profile, quizzes, analytics and term results |
| `/staff` | Staff portal: sign in and see only assigned classes, students and results |
| `/admin` | Website editor plus admissions, staff, students, classes, assignments, results and CBT administration |
| `/school-life` | School life and filterable gallery with lightbox |
| `/news` | News and announcements (demonstration content) |
| `/news/:slug` | Individual announcement |
| `/contact` | Contact details, call/WhatsApp/directions and Google Map |

## Content management

All editable site content lives in **`src/data/site.js`**:

- `SCHOOL` — address, hours, official social links.
- `PHONE` / `ADMISSIONS_PHONE` — displayed and dialable numbers.
- `PROGRAMMES` / `ADMISSION_CLASSES` — classes currently offered.
- `GALLERY` — gallery items, categories and alt text.
- `NEWS` — announcements. The current entries are clearly marked demonstration content.
- `FEATURES`, `VALUES`, `ADMISSION_STEPS` — homepage and admissions copy.

### Placeholders that must be replaced before launch

1. **Vision and mission statements.** No wording is invented for these. Sign in at `/admin`,
   open the website editor, and click the vision and mission text on the homepage or About
   page to add the approved statements (both pages share the same content).
2. **News and announcements.** Replace the demonstration items in `NEWS` with verified
   school announcements.
3. **Photography.** Images in `public/images/` are representative placeholders. Replace
   them with authentic school photographs of the same aspect ratios.
4. **Social media.** `SCHOOL.socials` is empty because no official page URLs were supplied.
   Add entries such as `{ type: 'facebook', label: 'Facebook', url: '…' }` and the footer
   icons will render automatically. No unverified profiles are linked.
5. **School email.** No email address is displayed, as none was supplied. `SCHOOL.admissionsEmail`
   is reserved for when one is confirmed.

No school history, founding date, achievements, testimonials or exam affiliations have been
invented anywhere on the site. Academic claims are limited to the classes currently offered.

## School management suite

The suite runs on Supabase and is defined in **`supabase/school-schema.sql`** (run after
`schema.sql`). It adds `applications`, `students`, `results`, `quizzes`, `quiz_questions`
and `quiz_attempts`, with RLS policies and security-definer functions.

**`supabase/staff-schema.sql`** adds `staff`, `class_subjects` and `teaching_assignments`,
which power the **Staff**, **Classes** and **Assignment** sections of the admin dashboard.
Staff records can hold several roles, and one staff member can hold any number of class and
subject assignments. Class subject lists edited there replace the built-in curriculum on the
public class pages.

**`supabase/portal-schema.sql`** adds the `staff` role, staff login accounts and
class-scoped RLS. A staff account sees only students and results in the classes it is
assigned to; the restrictions are enforced in Postgres, not just hidden in the UI.

### Admissions and onboarding

- `/apply` validates the form and writes to `applications` through `submit_application()`.
  Every submission receives a reference such as `PIC-2026-AB12CD` and starts at
  **Pending Verification**.
- `/admissions/status` looks up only the reference, student name, class, status and
  admission number through `application_status()` — applicants cannot list other records.
- Admins open **Dashboard → Admissions** to correct details, verify or reject an application.
  Approving calls `approve_application()`, which generates an admission number such as
  `PIC/2026/001`, creates the `students` row and provisions a confirmed Supabase Auth login
  in the form `<admission>@students.pathfinders.local`. The one-time temporary password is
  shown to the admin for handover.

### Results and report sheets

- Admins open **Dashboard → Results**, look up a student by admission number, enter the
  scores, and the totals, grades and average are calculated automatically. Junior classes
  use CA 40 + exam 60 with an A/C/P/F grade; senior classes use CA 30 + exam 70 with the
  WAEC A1–F9 scale.
- Results are saved as drafts or published. `/results` uses `find_result()` to return only
  published results and renders the shared A4 `ReportSheet` component; the **Print / Download
  PDF** button opens the browser print dialog with dedicated `@media print` styling.
- Students see published results in `/portal`.

### Class pages and CBT

- `/classes` and `/classes/:classId` list the five classes offered (JSS 1–3, SSS 1–2),
  subjects, study guidance and published quizzes.
- Admins create quizzes per class and add multiple-choice questions in **Dashboard → CBT
  Quizzes**, then publish them.
- Quizzes are served by `quiz_payload()` without the answer key. `submit_quiz()` grades
  server-side, returns a full review and stores an attempt when the user is a signed-in
  student. Results appear in the student portal as a score trend and per-subject accuracy bars.

### Admin, staff and student portals

- **Admin** (`/admin`) has vertical sections for Admissions, Staff, Students, Classes,
  Assignment, Resultsheet, CBT Quizzes and Website. Staff can be added and given a login
  from the Staff panel; every student record and result is readable from the Students
  panel. Only `admin` can approve applications or create/remove staff logins.
- **Staff** (`/staff`) signs in with the email and temporary password issued in the Staff
  panel. `my_staff_profile()` returns the staff record and assignments, and RLS limits
  students and results to the classes the teacher is assigned to. Class and subject lists
  come from **Dashboard → Assignment**.
- **Student** (`/portal`) signs in with admission number + password (mapped to the
  provisioned student email), and shows the profile, class quizzes, quiz analytics and
  term results with printable report sheets.
- Roles are `admin` / `editor` / `viewer` / `staff`. Students are `viewer` accounts linked
  through `students.user_id`; RLS limits them to their own record, published results and
  attempts. `admin` and `editor` manage results and quizzes; `staff` only reads their
  assigned classes.

Submitting an application still does **not** imply admission has been granted, and the form
copy reflects that.

## Accessibility, SEO and performance

- Semantic landmarks, skip link, labelled form fields, visible focus states, `aria-invalid`
  and `role="alert"` validation messages.
- Page titles and descriptions set per route; Open Graph tags and `EducationalOrganization`
  structured data.
- Reduced-motion support; scroll reveal animations are disabled when the user prefers reduced motion.
- Local system font fallbacks, lazy-loaded gallery imagery, explicit image alt text.
- Responsive navigation, galleries and forms tested from 390 px to 1440 px with no horizontal overflow.

## Project structure

```
public/
  favicon.svg
  images/            school photography
src/
  components/        shared UI, ReportSheet, admin panels
  content/           visual editor and Supabase content provider
  data/site.js       school details, navigation and marketing copy
  data/classes.js    class/subject definitions for class pages and CBT
  hooks/             usePageMeta
  lib/               Supabase client, content API and school management API
  pages/             one file per route
  App.jsx            routes
  index.css          Tailwind layers and design-system classes
  main.jsx           entry point
```

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel, or run `vercel`.
3. Build command `npm run build`, output directory `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project environment
   variables (Production + Preview).
5. Run `supabase/schema.sql`, `supabase/school-schema.sql`, `supabase/staff-schema.sql` and `supabase/portal-schema.sql` in the Supabase SQL editor.
6. The included `vercel.json` rewrites client-side routes to `index.html`.
