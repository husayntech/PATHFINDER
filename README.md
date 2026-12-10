# Pathfinders Islamic College — Website

The public-facing website for **Pathfinders Islamic College**, Ilorin, Kwara State, Nigeria.

> _Building Knowledge. Nurturing Faith. Shaping Tomorrow._

Designed and built with React, Vite and Tailwind CSS. The site presents the college's
academic programmes, Islamic upbringing, school life, news and admissions process, and
includes an online admission application with validation and a unique reference number.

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
| `/admissions/apply` | Online application form |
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

1. **Vision and mission statements.** The site deliberately shows "awaiting official
   statement" placeholders rather than invented wording. Add the approved statements in
   `src/pages/Home.jsx` and `src/pages/About.jsx` (search for `Awaiting official statement`).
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

## Admission application backend

The form validates on the client and always issues a unique reference in the format
`PIC-<year>-<6 characters>`. Submission is handled by `src/lib/applications.js`:

- **If `VITE_ADMISSION_ENDPOINT` is set**, the application is `POST`ed as JSON to that URL.
- **If it is not set**, the application is stored in the browser's `localStorage` so the
  flow can be reviewed. **Applications are not delivered to the school in this mode.**

Before going live, connect a real endpoint (for example a serverless function backed by
Supabase/PostgreSQL and an email or dashboard notification to the admissions office).
Copy `.env.example` to `.env` and set the endpoint:

```bash
VITE_ADMISSION_ENDPOINT=https://your-endpoint.example.com/admissions
```

The form has been carefully worded so that submitting does **not** imply admission has been
granted. Applications are shown as "Pending review" and families are prompted to call the
admissions line to confirm receipt.

## Future portals

Student, parent and administration portals are intentionally **not** included yet, in line
with the brief to deliver the public website first. No fake logins or non-functional portal
buttons exist. When the backend, authentication and permissions are implemented, portals can
be added as additional routes and a `/portal` area with role-based access.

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
  components/        Navbar, Footer, Layout, PageHero, GalleryGrid, NewsCard, CTABand, ...
  data/site.js       all editable content
  hooks/             usePageMeta
  lib/               application submission service
  pages/             one file per route
  App.jsx            routes
  index.css          Tailwind layers and design-system classes
  main.jsx           entry point
```

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel, or run `vercel`.
3. Build command `npm run build`, output directory `dist`.
4. Add `VITE_ADMISSION_ENDPOINT` in the Vercel project environment variables.
5. The included `vercel.json` rewrites client-side routes to `index.html`.
