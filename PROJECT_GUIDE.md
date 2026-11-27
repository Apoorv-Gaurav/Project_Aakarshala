# Aakarshala Project Guide

This guide is a map of the Aakarshala website for someone who wants to understand and edit it without guessing. It explains where each page lives, which content is hard-coded and which content comes from the CMS/database, and how the main form and image flows connect.

## The short version

This is a Next.js 16 website built with the App Router. Public pages live in `src/app/(app)`. Shared navigation and footer live in `src/components`. Payload CMS is configured in `src/payload.config.ts`; it provides the admin interface, API, and collections for projects and enquiries. PostgreSQL is the database, and Cloudinary handles project image uploads and image delivery.

The most important editing detail: the homepage is mostly hard-coded in `src/app/(app)/page.tsx`. The CMS is used for projects on the lower part of `/projects` and for project detail pages, but it does not currently drive the homepage project/service cards.

## How to run the site

From the project folder:

```bash
npm run dev
```

Then open `http://localhost:3000`. The Payload admin interface is at `http://localhost:3000/admin`.

Other useful scripts from `package.json`:

- `npm run build` creates a production build.
- `npm run start` serves a production build.
- `npm run lint` runs ESLint.
- `npm run generate:types` regenerates Payload TypeScript types.
- `npm run generate:importmap` regenerates the Payload admin component import map.

This project needs the environment variables in `.env.local` for its database, Payload, Cloudinary, payment, and notification integrations. Keep the values private. The variable names currently used are `DATABASE_URI`, `PAYLOAD_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RESEND_API_KEY`, and the three `WHATSAPP_*` variables.

## Where to edit common things

| If you want to change… | Start here | What to look for |
| --- | --- | --- |
| Homepage layout, text, hero image, sections | `src/app/(app)/page.tsx` | The page is a client component. Its `SERVICES` and `PROJECTS` arrays are near the top. |
| Homepage service cards | `src/app/(app)/page.tsx` | Edit the `SERVICES` array and the Services section that maps over it. |
| Homepage selected project cards | `src/app/(app)/page.tsx` | Edit the `PROJECTS` array and Selected Projects section. These cards are static. |
| About page | `src/app/(app)/about/page.tsx` | Text, image URLs, and sections are in the page component. |
| Projects listing | `src/app/(app)/projects/page.tsx` | Static showcase cards are at the top; CMS projects are fetched below. |
| A CMS project detail page | `src/app/(app)/projects/[slug]/page.tsx` | This page loads the project matching the URL slug. |
| Contact/consultation page | `src/app/(app)/contact/page.tsx` or `src/app/(app)/consultation/page.tsx` | Both currently submit consultation data and invoke the mock payment endpoint. |
| Navigation links and mobile menu | `src/components/Navbar.tsx` | Update the `links` array and the rendered nav. |
| Footer, contact details, social links | `src/components/Footer.tsx` | Address, phone, email, social URLs, and footer links are inline here. |
| Site-wide colors and base styles | `src/app/globals.css` | Theme variables are near the top; page-level Tailwind classes remain in each page. |
| Site title, description, fonts, shared page frame | `src/app/(app)/layout.tsx` | Metadata, fonts, Navbar, and Footer are set here. |
| CMS fields and admin collections | `src/collections/*.ts` | Each file describes one Payload collection's editable fields. |
| CMS setup and database connection | `src/payload.config.ts` | Collections, PostgreSQL adapter, editor, and admin user collection. |
| API behavior | `src/app/api/**/route.ts` | Each `route.ts` file is a server endpoint. |
| Cloudinary image URL optimization | `src/cloudinaryLoader.ts` and `next.config.ts` | Custom image loader and allowed image hosts. |

## How URLs map to files

The `(app)` folder is a Next.js route group. Parentheses organize routes but do not appear in the browser URL.

| Browser URL | File |
| --- | --- |
| `/` | `src/app/(app)/page.tsx` |
| `/about` | `src/app/(app)/about/page.tsx` |
| `/projects` | `src/app/(app)/projects/page.tsx` |
| `/projects/a-project-slug` | `src/app/(app)/projects/[slug]/page.tsx` |
| `/contact` | `src/app/(app)/contact/page.tsx` |
| `/consultation` | `src/app/(app)/consultation/page.tsx` |
| `/consultation/success` | `src/app/(app)/consultation/success/page.tsx` |
| `/admin` | Payload admin pages under `src/app/(payload)/admin/` |

Similarly, `(payload)` is a route group. Its layout sets up the Payload admin UI. `src/app/(payload)/api/[...slug]/route.ts` connects Payload's API endpoints; the `[...slug]` syntax is a catch-all route.

## How the pieces fit together

```text
Browser
  ├─ Public page URL → src/app/(app) page → shared app layout → Navbar and Footer
  ├─ /projects → hard-coded showcase cards + projects fetched from Payload/PostgreSQL
  ├─ /projects/[slug] → lookup in Payload projects collection → project detail view
  ├─ /admin → Payload admin → collections stored in PostgreSQL
  └─ Form or upload → src/app/api endpoint → Payload / Cloudinary / payment / email services
```

The public layout wraps public pages with the Navbar and Footer. The page file controls that page's content. Many pages include `'use client'` at the top because they use browser-side state, effects, animation, or event handlers. The project listing and project detail pages fetch Payload data on the server and do not have that directive.

## Homepage anatomy

Open `src/app/(app)/page.tsx`. The page currently contains the page markup and its display data in the same file. Its main sections are:

1. Hero with a background image, heading, and links to projects and consultation.
2. Philosophy text and image.
3. Services cards from the `SERVICES` array.
4. Selected project cards from the `PROJECTS` array.
5. A final call-to-action section.

To change text, edit the text inside the relevant JSX section. To change the card content, edit the matching array item. Each image is a URL, mostly a Cloudinary URL. To change the appearance, edit the Tailwind class names near the relevant JSX. For example, `py-20` changes vertical spacing, `text-4xl` changes text size, and `bg-[#FAF8F4]` sets a background color.

The homepage does not fetch the `services` or `projects` CMS collections. Editing a project in the CMS therefore does not automatically update the homepage's selected-project cards.

## Projects and the CMS

The `/projects` page has two separate sections in `src/app/(app)/projects/page.tsx`:

- The top showcase grid is a static `PROJECTS` array in the code. It currently renders cards with a non-clickable arrow treatment.
- The lower grid is loaded from the Payload `projects` collection. Those cards link to `/projects/{slug}`. The page sets `revalidate = 60`, so CMS changes may take up to about a minute to appear.

The detail route in `src/app/(app)/projects/[slug]/page.tsx` looks up one CMS project by its `slug`. It displays cover image, category, title, rich-text description, location, optional client/year/area, and gallery. A project must exist in the CMS with a matching slug for this route to show; otherwise it returns a not-found page.

The schema is `src/collections/Projects.ts`. It defines title, slug, category, location, client, completion year, area, cover image, gallery, rich-text description, and featured flag. The `featured` field is present in the schema, but the visible queries do not currently filter by it.

To add a project using the current CMS workflow:

1. Open `/admin` and sign in.
2. Choose Projects and create a record.
3. Fill in a unique slug, required title/category/location, and cover image. Add description and gallery images if needed.
4. Save and open `/projects/{slug}` to view the detail page.

The CMS uses `CloudinaryUploader` for project cover and gallery fields. That component calls `/api/cloudinary-upload`, which requires a signed-in Payload user, uploads the file to Cloudinary, and writes the returned URL into the field.

## Other CMS collections

`src/payload.config.ts` registers these collections:

| Collection file | Admin purpose | Used by visible public pages? |
| --- | --- | --- |
| `src/collections/Projects.ts` | Project records | Yes, project list and detail pages. Homepage showcase stays static. |
| `src/collections/Services.ts` | Service descriptions and features | No public page currently fetches this collection. |
| `src/collections/Team.ts` | Team bios and uploaded portraits | No public page currently fetches this collection. |
| `src/collections/Testimonials.ts` | Client quotes and ratings | No public page currently fetches this collection. |
| `src/collections/Media.ts` | Payload-managed uploaded media and image sizes | Used by collections that reference media uploads. Project images instead use Cloudinary URL text fields. |
| `src/collections/ContactMessages.ts` | Contact message schema | The current contact page instead submits to the consultations collection. |
| `src/collections/Consultations.ts` | Consultation form submissions and payment status | Yes, forms and payment endpoints create/update these records. |
| `users` in `src/payload.config.ts` | Payload admin accounts | Used to sign into `/admin`. |

The presence of a collection in the admin does not automatically make its content appear on the website. A page must explicitly fetch and render it.

## Forms and payment flow

Both `src/app/(app)/contact/page.tsx` and `src/app/(app)/consultation/page.tsx` currently post form data to `/api/create-consultation`. That endpoint is implemented in `src/app/api/create-consultation/route.ts` and creates a `consultations` record with `pending_payment` status.

The pages then call `/api/mock-payment` (`src/app/api/mock-payment/route.ts`). This is a simulated payment path. It changes the consultation to `paid_pending` and can send email/WhatsApp notifications if those environment variables are configured.

There are also real Razorpay-related server routes:

- `/api/create-razorpay-order` in `src/app/api/create-razorpay-order/route.ts`
- `/api/verify-payment` in `src/app/api/verify-payment/route.ts`

But the current forms do not call those routes. If you edit payment behavior, trace the `fetch(...)` calls in the page first; changing an API route alone will not change the user-visible flow unless the page uses it.

The consultation schema and allowed status values are in `src/collections/Consultations.ts`. The success page is `src/app/(app)/consultation/success/page.tsx`.

## Images and design

- Many current site images are remote Cloudinary URLs directly in the page/component code.
- `next.config.ts` configures a custom image loader and allows Cloudinary/localhost images.
- `src/cloudinaryLoader.ts` adds delivery/resize parameters to Cloudinary URLs used by Next Image.
- `public/` contains local static assets, including favicon and manifest images. A file there is served from the site root, such as `public/favicon.ico` → `/favicon.ico`.
- `src/app/globals.css` defines the warm neutral palette, text colors, font aliases, and base styles.
- `src/app/(app)/layout.tsx` loads Montserrat and Playfair Display and applies them as the sans and heading fonts.
- Page-specific layout is mostly Tailwind utility classes in the TSX files. `src/components/ui/button.tsx` is a small reusable button component; not every page uses it.

## API route map

| URL | File | What it does |
| --- | --- | --- |
| `/api/create-consultation` | `src/app/api/create-consultation/route.ts` | Creates a consultation record. |
| `/api/mock-payment` | `src/app/api/mock-payment/route.ts` | Simulates successful/failed payment and may send notifications. |
| `/api/create-razorpay-order` | `src/app/api/create-razorpay-order/route.ts` | Creates a Razorpay order and consultation record. |
| `/api/verify-payment` | `src/app/api/verify-payment/route.ts` | Updates a consultation after payment verification. |
| `/api/cloudinary-upload` | `src/app/api/cloudinary-upload/route.ts` | Authenticated Cloudinary upload used by the CMS project image field. |
| `/api/reset-admin` | `src/app/api/reset-admin/route.ts` | Resets or creates an admin user. Treat this as an operational endpoint; do not use it casually on a deployed site. |
| `/api` Payload catch-all | `src/app/(payload)/api/[...slug]/route.ts` | Payload's built-in REST/GraphQL API routing. |

## A few editing habits that help

1. Start from the URL. Find its `page.tsx` under `src/app/(app)`.
2. Find the text or data first. Search for a visible phrase, project title, or image URL if you are unsure where it is defined.
3. If content is CMS-backed, edit it in `/admin`; if it is in an array or JSX, edit the source file.
4. When changing a CMS field, check both the collection definition and the page that renders that field.
5. Preserve `alt` text when changing images. It is used by screen readers and can help with accessibility.
6. Do not put secrets in frontend/page files. Keep service credentials in environment variables and use them only in server-side route handlers/config.

Useful distinction: a page file named `page.tsx` creates a URL; a component file in `src/components` is reusable UI; a file named `route.ts` handles an API URL; a collection file defines CMS data fields.

## Project structure at a glance

```text
src/
  app/
    (app)/                 Public site routes and shared public layout
    (payload)/             Payload admin and Payload API integration
    api/                   Custom server API endpoints
    globals.css            Global theme and base styling
  collections/             Payload CMS collection schemas
  components/               Shared UI and CMS uploader
  lib/                      Small shared helpers
  payload.config.ts         Payload, PostgreSQL, and collection setup
  cloudinaryLoader.ts       Cloudinary image URL optimization
public/                     Static files served directly
```

`README.md` is still the generic create-next-app starter guide, so this document is the project-specific map.

