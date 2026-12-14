# School Website

A modern, fast, mobile-first school website built with Next.js App Router,
TypeScript, Tailwind CSS, Supabase and Vercel. It ships with a public site, an
invitation-only admin dashboard, online forms and all the plumbing needed to
publish news, events, gallery images, documents, vacancies, governors, staff,
fees, achievements, announcements and portal links.

This project is set up for **Al-Haqq Scholars Schools and Golden College**.
The name and short name are configured, while the remaining facts (address,
phone numbers, email, WhatsApp, hours, motto, socials, portal links) are empty
placeholders. Fill them in only once the school has confirmed them.

## What is included

**Public site**

- Home with a photo slider, news preview and portal hub
- About, Principal's Message, Board of Governors
- Academics, Admissions, multi-step online application
- Portals hub (payments, class sites, student/parent/cooperative logins)
- Student Life, Rules & Regulations, Extracurricular Activities
- Achievements (published from the dashboard)
- News & Events with individual article pages
- Gallery with a keyboard-operable lightbox
- Downloads library
- Academic calendar
- Careers with vacancy pages and CV upload
- Staff Cooperative Society
- Contact form with click-to-call, WhatsApp and map support
- FAQ, Search, Privacy Policy, Terms of Use, branded 404
- Sitemap, robots.txt, per-page metadata, Open Graph and School JSON-LD

**Admin dashboard**

- Invitation-only Supabase auth with an `is_admin()` database check
- Session re-check on every server action (defence in depth)
- Student database: identity, class, guardian, health notes, portal PIN, photo
  and parent links, with search and class/status filters
- Admission numbers generated automatically and uniquely when the field is left
  blank (`AHS/<year>/<number>`, database sequence)
- Academic sessions and terms with automatic promotion at the start of a session
- Suspend or withdraw a student; suspend or withdraw a teacher; block a parent
- Printable student ID cards (front and back) generated from the student record
- Parent and teacher account creation, child linking, password resets and class
  assignments
- Result compilation per class, session and term (CA1 20 + CA2 20 + Exam 60),
  with per-student or whole-class publishing and printable report sheets
- Parent complaints and reviews inbox with status and replies
- Content publishes to the public site as soon as it is saved, with an optional
  draft state to hide an item
- News, events, calendar, gallery, downloads, governors, staff, careers,
  achievements, fees and announcements
- Unified inbox for enquiries, admission applications and job applications,
  with New / Contacted / Admitted / Closed statuses
- Settings for contact details, colours, socials, portals, announcement banner
  and news ticker
- Image and document uploads (8 MB limit)
- Add additional administrators by email

**School portals**

- Parent login (`/parent/login`): see each child's published results, print the
  report sheet, view the ID card and send complaints or reviews to the school.
- Staff sign-in (`/admin/login`): administrators and class teachers sign in here.
  Teachers see only their assigned classes, enter CA and exam scores, print
  previews and publish results. The student sign-in (`/student/login`) remains
  available for students but is not linked from the public website.
- Portals hub at `/portals` links the parent portal and the existing external
  links.


**Forms and anti-spam**

- Contact, admission and job application forms
- Honeypot fields, a minimum fill-time check and per-IP rate limiting
- Direct-to-storage uploads (public form uploads are restricted by RLS)
- Optional email alerts through Resend

**Accessibility and performance**

- Mobile-first layouts and responsive navigation
- Keyboard-operable slider and gallery
- Reduced-motion support
- Semantic headings, labelled controls and visible focus styles
- Optimised local WebP/JPEG images with `next/image`

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

The site runs without Supabase on first start. Forms and the admin dashboard
show setup notices until Supabase is configured.

```bash
npm run typecheck
npm run lint
npm run build
npm start
```

## 1. Supply the school's details

Open `src/config/school.ts` and replace the placeholders:

| Field | What to enter |
| --- | --- |
| `name` | The school's official name |
| `legalType` | e.g. "Private, co-educational secondary school" |
| `established` | Year or date the school was established |
| `motto` | Official motto, if any |
| `address` | Street, area, city, state, country and a Google Maps query |
| `phones` | Verified phone numbers, one per line |
| `whatsapp` | International format, digits only (e.g. `+2348000000000`) |
| `email` | Public-facing email address |
| `hours` / `days` | Opening hours and working days |
| `mission` | Mission statement, if the school has one |
| `calendar.terms` / `calendar.summer` | How the school year runs |
| `socials` | Facebook, Instagram, YouTube, Twitter/X URLs |
| `portals` | Payment, class sites, external programmes, student/parent/cooperative logins |

Only publish details that the school has confirmed. Empty values are hidden
throughout the site and in structured data.

Optional content in the same file:

- `programmes` — add an entry when the school confirms a programme. Empty by
  default, so the programmes section stays hidden.
- `identityThemes` — add values/priorities. Empty by default.
- `achievements` — kept for reference, but the public page reads from the
  database, so add achievements through the admin dashboard.
- `faqs` — the starter questions describe how the website works and are safe to
  publish; replace them with school-specific answers when ready.

## 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Run `supabase/portal.sql` (students, parents, teachers, results, feedback,
   student sessions and their row-level security). It is safe to re-run.
4. Run `supabase/academics.sql` (academic sessions and terms, automatic admission
   numbers, promotion, and the suspend/withdraw/block statuses). It is safe to
   re-run.
5. Run `supabase/seed.sql` (optional; creates empty settings rows).
6. In **Project Settings → API**, copy the project URL, anon key and service
   role key into `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=https://www.your-domain.com
```

The service role key is required by the portals: it creates parent and teacher
accounts, manages student sessions and attaches uploaded photos. It is used on
the server only — never expose it to the browser.

### Create the first administrator

1. Create a user in **Authentication → Users** (or sign up at `/admin/login` if
   email confirmation is disabled).
2. In the SQL editor, run:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;
```

3. Sign in at `/admin/login`.

`SUPABASE_SERVICE_ROLE_KEY` is required for the portals and the "add admin by
email" feature. Keep it server-side; never expose it to the browser.

## 3. Branding

The default brand is a light-pink palette with deep-rose text and buttons for
readable contrast.

- Tailwind tokens: `tailwind.config.ts`
- Config defaults: `brand` in `src/config/school.ts`
- Theme colour: `viewport.themeColor` in `src/app/layout.tsx`
- Logo: `src/components/SchoolMark.tsx` (inline SVG used in the header,
  footer and admin login)
- Favicon: `src/app/icon.svg`
- Apple touch icon: `src/app/apple-icon.png`
- Open Graph image: `public/images/og.jpg`

To use the school's own logo, replace `SchoolMark` with an image or update the
SVG paths. Keep the favicon and Apple touch icon in sync.

### Photos

Neutral campus images live in `public/images/home/` and are listed in
`src/lib/home-photos.ts`. Replace the files with the school's own photographs
when they are available. The slider, gallery fallback and interior page photos
all read from that file.

The images in this repository are generic school scenes, not photographs of any
particular school. Replace them before launch if the school has real photos.

## 4. Content and the admin dashboard

Administrators can manage:

- News and events (with images)
- Academic calendar entries
- Gallery images
- Downloads and documents
- Governors, staff and careers
- Achievements and fees
- Announcements and the news ticker
- Site settings and portal links

Everything an administrator saves is published immediately and appears on the
public site — home page, section page, news flash, announcement bar — without a
redeploy. New entries default to **published**; choose **Draft** only when you
want to hide an item until later. Toggling an item between published and draft,
deleting it, or saving settings takes effect on the next page load.

Public queries return published rows only. The database enforces this with
row-level security, and server actions check the admin session again before
writing. Every save also clears the public route cache so no visitor keeps
seeing an older copy.

### Uploads

Files are stored in the public `uploads` bucket:

- `admin/…` — written by administrators
- `form-uploads/…` — written by public forms, restricted to document and image
  extensions
- `students/<student id>/…` — passport photographs

Passport photos are capped at 8 MB and upload directly from the browser using a
short-lived signed URL, so they bypass the serverless request-body limit. The
server verifies the path before attaching it to the student record.

## 5. School portals

### Roles at a glance

| Role | Signs in at | Sees |
| --- | --- | --- |
| Admin | `/admin/login` | Everything: students, accounts, results, feedback, site content |
| Teacher | `/admin/login` | Only the classes assigned to them: results, report sheets, feedback |
| Parent | `/parent/login` | Only their linked children: published results, ID card, feedback |
| Student | `/student/login` | Their own photo, ID card and published results (page not linked publicly) |

### Setting up a class and its results

Classes run from **Creche**, **Kindergarten 1–2** and **Nursery 1–2** through
**Basic 1–5**, **JSS 1–3** and **SS 1–3**. The same list powers admissions,
student records, teacher class assignments, results and class-site links.

1. **Add students** — Admin → Students. Name and class are required; leave the
   admission number blank and the system assigns the next unique one
   (`AHS/2026/001`). Guardian, health notes and photo are optional. Search and
   filter by class or status.
2. **Create parent accounts** — Admin → Parents. Create the login, then link
   each child. A parent can have several children; a child can have several
   parents or guardians.
3. **Create teacher accounts** — Admin → Teachers. Pick the classes each
   teacher owns. Teachers can only see and edit those classes.
4. **Set student PINs** — open a student record and set a 4–12 digit PIN. Give
   it to the student privately. Clearing the PIN blocks student sign-in.
5. **Enter results** — Admin → Results or the teacher dashboard. Choose session,
   term and class, then open a student. Every subject has First CA (max 20),
   Second CA (max 20) and Exam (max 60); the total out of 100 and the grade are
   calculated automatically. Save as draft while working.
6. **Publish** — publish one student or the whole class. Parents and students
   only ever see published rows. The report sheet adds attendance, teacher and
   principal remarks and the next term date, and prints or saves as PDF from the
   browser.

The same report sheet component is used in the admin preview, teacher preview,
parent portal and student portal, so the template never drifts. Grading is
A 70–100, B 60–69, C 50–59, D 45–49, E 40–44, F below 40.

### Academic sessions and promotion

Admin → Academic sessions stores each session and its three terms. Mark one
session current. On its first day — and every time it is set current after that
date — the next dashboard visit runs the promotion routine: every active student
moves up one class (Basic 1 → Basic 2, JSS 3 → SS 1) and SS 3 is marked
graduated. The routine is idempotent, so a student is never moved twice in the
same session. Use **Run promotion now** to trigger it immediately.

Teachers are not promoted automatically: a class teacher keeps their assigned
classes until an admin changes them in Admin → Teachers, either by saving new
classes or using **Move classes up one**. The current session is
also shown on the public calendar (`/calendar`) with each term's start and end
dates, and it becomes the default session on the result pages.

Suspended or withdrawn students lose student-portal access immediately, while
their parents keep signing in and sending complaints unless the admin blocks the
parent account. Suspended or withdrawn teachers cannot sign in or use the portal
until restored.

### ID cards

The ID card is generated from the student record. It shows the student's name,
photograph, admission number, date of birth and guardian name and phone. Class
and blood group are deliberately not printed because the card is bought once and
kept for the student's whole time at the school. A student signs in with their
admission number and PIN, takes a photo with the phone camera or chooses one
from the gallery, and the school supplies every other detail. Parents and admins
can print the card from their dashboards.

## 6. Optional email alerts

Set a Resend API key to receive an email whenever a form is submitted:

```bash
RESEND_API_KEY=re_...
ALERT_EMAIL_FROM="School Website <alerts@your-domain>"
ALERT_EMAIL_TO=office@your-domain
```

If these are unset, submissions are still stored in Supabase and alerts are
skipped.

## 7. Security model

- Public can read published content and public settings.
- Public can insert form submissions only.
- Admins can read and write all content through `is_admin()`.
- Every server action calls `requireAdmin()` and re-checks the session.
- Parents can only read their linked children, their published results and their
  own feedback; they can only write feedback for a linked child. A blocked
  parent cannot read anything or submit feedback.
- Teachers can only read and write results, sheets and feedback for the classes
  assigned to them, and only while their account is active.
- Students use an httpOnly token session stored as a hash in
  `student_sessions`; the PIN itself is never stored in plain text.
- Public form uploads are limited to the `form-uploads/` prefix and safe file
  types; passport photos are restricted to each student's folder.
- Forms use a honeypot, a time trap and a database-backed rate limit.
- Admin routes are disallowed in `robots.txt`.

## 8. SEO

- Metadata template and Open Graph tags in `src/app/layout.tsx`
- School JSON-LD from `src/config/school.ts` (empty fields are omitted)
- `src/app/sitemap.ts` and `src/app/robots.ts`
- Per-page metadata on every public page
- To preserve links from an older website, add 301 redirects in
  `next.config.mjs`.

## 9. Deploy to Vercel

1. Push the repository to Git.
2. Import it in Vercel (framework preset: **Next.js**).
3. Add the environment variables from `.env.example`.
4. Deploy.
5. Add the custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL`.

## Project structure

```text
src/
  app/                 routes, metadata, sitemap, robots, server actions
  components/          header, footer, slider, gallery, forms, UI
  config/school.ts     school identity and public content defaults
  lib/                 Supabase clients, data fetchers, settings, utilities
supabase/
  schema.sql           tables, enums, triggers, RLS, storage policies
  portal.sql           students, parents, teachers, results, feedback, sessions
  academics.sql        sessions/terms, admission numbers, promotion, statuses
  seed.sql             empty settings rows
public/images/         logo mark, campus images, Open Graph image
scripts/               image optimisation helper
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run format` | Prettier |

## Content rules

- Do not invent fees, results, names, testimonials or statistics.
- Publish only details the school has confirmed.
- Keep sections hidden until real content exists.
- Replace the neutral images and placeholder identity before launch.
