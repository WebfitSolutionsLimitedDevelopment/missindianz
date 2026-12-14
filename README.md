# missindianz.co.nz

The new Miss IndiaNZ website: Next.js 16 (App Router) on Vercel, with content, applications and enquiries in the shared Supabase project.

- **Design:** midnight blue, champagne gold and ivory; Cormorant Garamond + Manrope. Styles in `src/app/globals.css`.
- **Content:** historic content, images and videos come from the legacy archive in `/legacy` (see `legacy/README.md`). Nothing listed in `legacy/OUTDATED.md` is carried over. 2027 dates and fees are placeholders ("To be announced") until Rhythm House confirms them.
- **Shared database:** this site only uses `missindianz_*` tables and the `missindianz-applications` (private) and `missindianz-public` buckets. It never reads or writes the Mr IndiaNZ or Miss India South Pacific tables.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Without Supabase env vars the site runs from the seed in `src/content/seed.ts`; forms show a "not connected yet" message.

## Set up Supabase (once)

1. Apply `supabase/migrations/20261208000000_missindianz_init.sql` (SQL editor or `supabase db push`). It is idempotent and only creates `missindianz_*` objects.
2. Run `supabase/seed.sql` to load the historic content (regenerate it with `npm run seed:sql` after editing `seed.ts`).
3. Create admin users in Supabase Auth (email + password), then allow them:
   `insert into public.missindianz_admins (email) values ('someone@rhythmhouse.co.nz');`

## Environment variables (Vercel)

See `.env.example`. Required for forms and admin: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`. Optional: `NEXT_PUBLIC_GA_ID`, `NOTIFY_EMAIL` (defaults to events@rhythmhouse.co.nz).

## How things work

| Area | Where |
|---|---|
| Application form (3 photos, private storage, emails) | `src/components/ApplicationForm.tsx`, `src/app/api/apply/*` |
| Sponsorship / contact / volunteer / nomination forms | `src/components/EnquiryForm.tsx`, `src/app/api/enquiry` |
| Admin (`/admin`) | `src/app/admin`, field definitions in `src/lib/admin/tables.ts` |
| Redirects from old WordPress URLs | `src/content/redirects.json` (from `legacy/url-inventory.csv`), wired in `next.config.ts` |
| Images | Optimised from `/legacy/media` by `npm run images` → `public/images` (list in `scripts/image-manifest.mjs`) |
| SEO | per-page metadata, `sitemap.xml`, `robots.txt` (previews are noindex), Organization + FAQ schema |

Photos are resized and re-encoded in the browser before upload (max 2000px JPEG, strips EXIF/location), then uploaded straight to Supabase Storage with short-lived signed URLs, so Vercel's request-size limit never applies.

## Yearly refresh

Admin → Settings (season, announcement, open applications) → Key dates → Entry fees → after the show add Events, Winners, Contestants and Gallery for that year → update Sponsors.

## Go-live checklist

- [ ] Migration + seed applied; admin users added
- [ ] Vercel env vars set; Resend domain verified for missindianz.co.nz
- [ ] Test application (with photos), sponsorship and contact forms; confirm both emails arrive
- [ ] GA4 id added
- [ ] DNS: point `missindianz.co.nz` and `www` to Vercel (note: `www` currently CNAMEs to a third-party host, see `legacy/README.md`)
- [ ] Spot-check redirects from old URLs
