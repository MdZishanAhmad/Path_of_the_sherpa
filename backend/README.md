# Path of the Sherpa — Next.js website with a full admin panel

Your React site, rebuilt on **Next.js (App Router)** with a database and an admin panel.
**Everything on the site is editable from `/admin`**: menu and footer, every page's text and images, treks, blog,
team, reviews, FAQs, gallery, contact details, SEO — with a **rich text editor** (Tiptap) and a **media library**.
The design is exactly the same as the React version.

## 1. Run it locally

You need Node.js 18.18+ (20 or 22 recommended).

```bash
npm install
cp .env.example .env          # then open .env and set AUTH_SECRET (see below)
npm run setup                 # creates the database and fills it with your current content
npm run dev                   # http://localhost:3000
```

* Website: http://localhost:3000
* Admin: http://localhost:3000/admin — log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
  (default `admin@pathofthesherpa.com` / `ChangeMe123!`). **Change the password** under *My account*.

Generate a secret for `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`npm run setup` is safe to repeat: it only fills things that are still empty and never overwrites your edits.

## 2. What you can edit in the admin

| Admin section | What it controls |
|---|---|
| **Pages** | Home, About, Treks, Blog, Team, Reviews, Gallery, FAQ, Contact, Book: banner, headings, text, buttons, images, every section, SEO. Privacy & Terms use the text editor. **Add your own pages** (they get their own address, e.g. `/safety-policy`). |
| **Treks** | Everything about a trek (facts, price, itinerary, includes, FAQs, photos, SEO). Drives trek pages, the home slider, the comparison table, the Treks menu dropdown and the footer list. Reorder with the arrows. |
| **Blog posts** | Articles written with the editor (headings, lists, quotes, links, images). The “In this article” list is built automatically. |
| **Team**, **Gallery**, **FAQs**, **FAQ groups** | Add / edit / hide / reorder. FAQs can be shown on the home page. |
| **Reviews** | Reviews sent from the website arrive as *Pending* — approve them (or reject). Mark some “show on home page”. |
| **Navigation & footer** | Header menu (with dropdowns; the Treks dropdown can list all treks automatically) and every footer column (add/remove columns). |
| **Site settings** | Name, logo, top bar, header button, phone/email/WhatsApp/address/hours/map, social links, call-to-action band, footer text & badges, default SEO. |
| **Lists & categories**, **Statistics**, **Packing list** | Regions, difficulty levels, blog categories, gallery categories, About-page numbers, “what to pack”. |
| **Media library** | Upload images (JPG, PNG, WebP, GIF, AVIF, up to 10 MB). Pick them in any image field or inside the editor. |
| **Enquiries**, **Subscribers** | Messages from the Contact and Book forms, and newsletter sign-ups (CSV export). |

## 3. Deploying

You need a host that can run Node.js and keep files on disk (a small VPS, Railway, Render, Fly.io, DigitalOcean App Platform…).

```bash
npm install
npm run setup        # first time only
npm run build
npm start            # port 3000, put it behind HTTPS (Nginx/Caddy/your host)
```

Set these in the production environment: `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (first run), `SITE_URL`
(e.g. `https://pathofthesherpa.com`), and `DATABASE_URL`. **Keep the SQLite file (`prisma/dev.db`) and the `uploads/`
folder on a persistent disk and back them up.**

### Vercel / serverless hosts
These have no permanent disk, so SQLite and local uploads will not work there. Use:
1. **PostgreSQL** (Neon, Supabase, Vercel Postgres…): in `prisma/schema.prisma` change `provider = "sqlite"` to `"postgresql"`, set `DATABASE_URL`, run `npm run setup`.
2. **Cloud image storage**: replace the file-writing part of `src/app/api/admin/upload/route.js` and `src/app/media/[...path]/route.js` with S3 / Cloudinary / Vercel Blob. Everything else keeps working.

## 4. Email notifications (optional)
Fill the `SMTP_*` values in `.env` and new enquiries / reviews are also emailed to the address in *Site settings → Contact* (or the “notification” address). Without SMTP they are still saved and visible in **Enquiries**.

## 5. Security notes
* Admin login uses a signed, `httpOnly` cookie (JWT) and bcrypt password hashing; `/admin` and `/api/admin` are protected by middleware **and** inside each route.
* Login and public forms are rate-limited per IP; forms have a hidden spam trap. (The limiter is in memory — if you run several server instances, use a shared store such as Redis.)
* All editor content is sanitised on the server before saving (scripts, event handlers and unsafe links are removed).
* Uploads are checked by type and file signature; they are served from `uploads/`, not executed.
* Cross-site writes to the admin API are rejected.

## 6. Project map

```
prisma/schema.prisma      database tables          prisma/seed.mjs   fills the DB from your old content
src/lib/defaults.mjs      default text/menus/pages (fallbacks + seed)
src/lib/data.js           everything the public site reads
src/app/(site)/…          public pages (home, treks, blog, about, team, reviews, gallery, faq, contact, book, [slug])
src/app/admin/…           admin screens                  src/admin/…   admin UI (forms, editor, lists, menus, media)
src/app/api/admin/…       admin API (generic CRUD in [resource], menus, settings, upload, export)
src/app/api/{contact,booking,newsletter,reviews}   public form endpoints
src/components/…          website components (same look as before)     src/app/globals.css   the site's styles
```

Add a new editable field: add the column in `schema.prisma` → add it to the resource in `src/lib/resources.js`
and the form in `src/admin/schemas.js` → run `npx prisma db push`.
