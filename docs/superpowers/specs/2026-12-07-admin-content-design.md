# Admin-managed testimonials & case studies — design

Date: 2026-12-07 · Branch: `feature/admin-content` · Status: draft for approval

## 1. Intent

indiasaathi.com is today a one-page static brochure (Astro 7, deployed on Vercel from
`indiasaathi/IndiaSaathi`). Two additions:

1. **Publish case studies** — starting with Suresh's write-up _"How India Saathi Takes Care of
   Your Property in India"_ (source: `India Saathi - Case Study.docx`).
2. **A private admin panel** where the two admins — **Yash** and **Suresh** — add, edit, publish
   and delete **testimonials** and **case studies** themselves, directly on the website, without
   code changes or a developer.

Why (as stated): both admins should be able to manage this content on the site. The admin panel
does not need a public button — a direct URL is enough.

Audience for the public content: NRI prospects deciding whether to trust India Saathi with their
property/assets. Testimonials and case studies are trust signals.

## 2. Goals, non-goals, anti-goals

**Goals**

- Admins sign in at a direct URL, each with their own username + password.
- Add / edit / publish-unpublish / delete testimonials and case studies.
- Case studies keep Word-style formatting (headings, bold, bullet/numbered lists, quotes) and can
  include photos. Admin can **import a .docx** to pre-fill the editor (Suresh writes in Word).
- The first case study ships pre-loaded, published, and editable like any future one.
- Changes appear on the public site within ~30 seconds, no rebuild.
- The live site keeps working throughout; nothing reaches `main` until Vercel is configured.

**Non-goals**

- Public testimonial submission, comments, moderation queues.
- More than two admins / roles / permissions UI / password reset by email.
- A general blog with categories, tags, authors, search, RSS.
- A full site navigation redesign.

**Anti-goals (failure even if it "works")**

- The live site breaking or going blank because the database/env isn't set up yet.
- The brochure look degrading — new public sections must match the existing navy/gold design.
- Anyone other than the two admins being able to write content, or injecting script/HTML via
  content (stored XSS).
- An editor so fiddly Suresh can't use it on his own (must work on a phone too).

## 3. Constraints

- **No Vercel access right now.** Build and verify everything locally; hand over a short go-live
  checklist. The work lives on `feature/admin-content` and is merged to `main` only after Vercel is
  set up (pushing the branch creates a harmless Vercel preview; `main` = production is untouched).
- **Claude may not enter credentials.** Admin passwords, session secret and any tokens are set by
  Yash. Local development uses throwaway test credentials recorded in `.env.example`.
- **Vercel Hobby plan** (personal account; the India Saathi project is under a separate Vercel
  account). Note: Hobby is for non-commercial use — Pro is the correct plan for a business. Not a
  blocker.
- **Vercel function request body limit is 4.5 MB** → photos must be compressed in the browser
  before upload.
- Stack is Astro 7.4 / Node 22+. Available: `@astrojs/vercel@12` (peer `astro ^7`).

## 4. Approaches considered

|       | Approach                                                                                                                     | Trade-off                                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| A     | **Keystatic** (Git-based CMS at `/keystatic`, GitHub sign-in, content as files in the repo, ~1 min rebuild per save)         | No DB, free history; generic admin look, 1-min delay, needs GitHub App setup |
| **B** | **Custom admin + Postgres + Vercel Blob** (own `/admin` in site style, per-admin password, instant-ish updates, Word import) | More code to own & secure; needs a DB + blob store provisioned on Vercel     |
| C     | Hosted CMS (Sanity, embedded studio)                                                                                         | Extra third-party account; overkill for two content types — dropped          |

**Chosen: B** (Yash's pick). Note B also needs Vercel (database + file store) before it can go
live; that is handled by the go-live checklist (§10).

## 5. Architecture

- Astro stays **static by default**; add the `@astrojs/vercel` adapter. Routes that read the
  database render on demand (`export const prerender = false`): the **homepage**, case study pages,
  admin pages, admin APIs, and the sitemap. The 404 page stays static.
- **Database: Postgres.** Production: Neon via the Vercel Marketplace (free tier; the integration
  injects `DATABASE_URL`). Local dev: **PGlite** (embedded Postgres, data in `.data/pglite/`,
  gitignored) so the whole thing runs with zero accounts. One tiny adapter exposes
  `query(sql, params)` over either driver; plain parameterised SQL, no ORM.
- **Schema is created at runtime** on first DB use (`CREATE TABLE IF NOT EXISTS …`, memoised per
  instance). No build-time DB dependency — builds succeed with no `DATABASE_URL`.
- **Photos:** production → Vercel Blob (public URLs, `BLOB_READ_WRITE_TOKEN` injected when the
  store is connected). Local dev → files in `.data/uploads/` served by a dev-only route. Same
  `saveImage(file) → url` interface.
- **Graceful degradation:** if `DATABASE_URL` is absent in production — **or the database errors
  or times out** — public pages render without the new sections (homepage looks exactly like
  today; `/case-studies` shows a "coming soon" state) and `/admin` shows a "not configured yet /
  temporarily unavailable" message. Nothing 500s.
- **Build config:** the Vercel adapter writes its own output (Build Output API), so
  `outputDirectory: "dist"` is removed from `vercel.json`. Astro is bumped from 7.3.2 to the
  current 7.4.x alongside the adapter.

## 6. Content model

**testimonials**

| field                                | notes                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------- |
| id                                   | serial                                                                  |
| client_name                          | as it should appear, e.g. "R. Mehta" (admin decides how much to reveal) |
| client_location                      | e.g. "Dubai, UAE"                                                       |
| service                              | optional free text, e.g. "Property Sale"                                |
| quote                                | plain text, ≤ 1,000 chars, line breaks preserved                        |
| published                            | boolean, default false                                                  |
| sort_date                            | date shown/ordered by (default today); newest first                     |
| created_at / updated_at / updated_by | updated_by = admin username                                             |

**case_studies**

| field                                | notes                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------- |
| id                                   | serial                                                                                      |
| slug                                 | unique, auto from title, editable; changing it later is allowed (old URL 404s — acceptable) |
| title                                |                                                                                             |
| summary                              | 1–2 sentences; used on cards and as meta description                                        |
| cover_image_url                      | optional                                                                                    |
| body_html                            | sanitised HTML from the editor (see §8)                                                     |
| published                            | boolean, default false                                                                      |
| published_at                         | set when first published; shown on the article                                              |
| created_at / updated_at / updated_by |                                                                                             |

**meta** — key/value, used for the one-time seed flag (`seed_case_study_v1 = done`), so deleting
the seeded case study never resurrects it.

**login_attempts** — username, ip, attempted_at, success (for rate limiting).

## 7. Public site

- **Homepage**: two new sections after "NRIs We Serve", before the footer, in brochure style:
  - **"What Our Clients Say"** — published testimonials as cards (gold quote mark, quote, name ·
    location, service tag). Shows up to 6 newest; hidden entirely when there are none.
  - **"Case Studies"** — up to 3 newest published case studies as cards (cover image if any,
    title, summary, "Read case study →"), plus "View all case studies" when there are more than 3.
    Hidden when none.
- **`/case-studies`** — list of all published case studies (cards).
- **`/case-studies/[slug]`** — article page: compact navy header bar (INDIA SAATHI wordmark →
  home, "Book a Free Consultation" button opening the existing contact dialog), title, published
  date, cover image, body with article typography derived from the brochure (Playfair headings,
  Lato body, gold bullets, gold-ruled blockquotes), closing CTA band, existing footer.
  Drafts are viewable only by a signed-in admin (preview banner shown).
- **SEO**: per-article title/description/canonical/OG; `Article` JSON-LD; `@astrojs/sitemap` is
  replaced by an on-demand `/sitemap.xml` listing `/`, `/case-studies` and each published case
  study; `robots.txt` updated to point to it, and the old `/sitemap-index.xml` redirects to it
  (it may already be registered in Search Console).
- **Freshness/caching**: public on-demand responses send
  `Cache-Control: public, s-maxage=30, stale-while-revalidate=86400` → visitors get CDN-fast pages,
  edits show within ~30 s. Any response for a signed-in admin is `private, no-store`.

## 8. Admin panel

- **URL:** `/admin` — not linked anywhere, `noindex` (meta + `X-Robots-Tag`). Security comes from
  the login, not the obscurity of the URL.
- **Screens** (mobile-friendly, navy/gold, same fonts):
  - `/admin/login` — username + password.
  - `/admin` — dashboard: two lists (testimonials, case studies) with status (Published/Draft),
    last edited by/when, Edit, View, and "+ New" buttons; Sign out.
  - Testimonial form — the fields in §6, live character count, Save, Publish toggle, Delete
    (with confirm).
  - Case study editor — title, slug, summary, cover image upload, **rich-text editor**, Publish
    toggle, Save, Delete (confirm), "View on site" (cache-busting link, works for drafts).
- **Rich-text editor:** Tiptap (vanilla JS, no React). Toolbar: Heading, Subheading, Bold, Italic,
  Bullet list, Numbered list, Quote, Link, Image, Undo/Redo. Pasting from Word keeps basic
  formatting.
- **"Import from Word (.docx)"** button: converts in the browser with `mammoth`, then cleans up,
  because Suresh's headings are bold paragraphs, not Word heading styles:
  - first bold-only paragraph → fills the **Title** field and is removed from the body;
  - bold-only paragraph wrapped in quotes (“…”) → **blockquote**;
  - bold-only short line (≤ 80 chars) not ending in `.` → **Heading**, except lines starting with
    `N.` → **Subheading**;
  - bold-only sentence ending in `.` stays a bold paragraph;
  - images embedded in the .docx are uploaded through the normal image path.
    Import replaces the editor contents (with a confirm if not empty); the admin reviews and saves.
- **Images:** resized in the browser to max 1600 px, JPEG/WebP ~80 % (target < 1 MB), then
  uploaded. Server re-validates type (jpeg/png/webp) and size (≤ 4 MB).
- **Server-side sanitising** of `body_html` on every save (`sanitize-html` allowlist: p, h2, h3,
  strong, em, ul, ol, li, blockquote, a[href], img[src, alt], br). Links get
  `rel="noopener noreferrer"`; `img src` must be our own upload URLs. Testimonials are plain text
  and always rendered escaped.

## 9. Authentication & security

- **Two named accounts**, configured by env var, no sign-up:
  `ADMIN_USERS="yash:<hash>;suresh:<hash>"` where `<hash>` is scrypt (Node `crypto`) with per-user
  salt. `npm run admin:hash` prompts for a password (hidden input) and prints the hash line to paste
  into Vercel. Changing a password = new hash + redeploy.
- **Session:** signed cookie (HMAC-SHA256 with `SESSION_SECRET`), payload `{username, expires}`,
  30-day expiry, `HttpOnly; Secure; SameSite=Lax; Path=/`. Sign-out clears it. Rotating
  `SESSION_SECRET` signs everyone out.
- **Login rate limit:** after 5 failed attempts for a username (or 20 from an IP) within 15 min,
  further attempts are refused for 15 min (tracked in `login_attempts`). Generic error message
  (no "user exists" leak). Constant-time hash comparison.
- **CSRF:** every state-changing request must be POST with a same-origin `Origin` header, plus the
  SameSite cookie.
- All admin pages/APIs check the session server-side; unauthenticated → redirect to login (pages)
  or 401 (APIs).
- `updated_by` recorded on every write so the two admins can see who changed what.

## 10. Seed & go-live

- **Seed:** the first case study is pre-converted from the .docx (via the same import cleanup,
  then hand-checked) and stored as `src/seed/case-study-property-care.html` + metadata. On first DB
  use, if `meta.seed_case_study_v1` is unset, it is inserted **published** with slug
  `how-india-saathi-takes-care-of-your-property`, summary written from its intro, and the flag
  set.
- **Go-live checklist (Yash, when Vercel access is available)** — documented in `DEPLOY.md`:
  1. Vercel → Storage → create **Neon Postgres** (free) and connect it to the project →
     `DATABASE_URL` appears automatically.
  2. Vercel → Storage → create a **Blob** store and connect it → `BLOB_READ_WRITE_TOKEN` appears.
  3. Run `npm run admin:hash` twice locally (one password each for yash and suresh); add
     `ADMIN_USERS` and a random `SESSION_SECRET` (`npm run admin:secret` prints one) as Production
     env vars.
  4. Merge `feature/admin-content` → `main` (auto-deploys).
  5. Open `indiasaathi.com/admin`, sign in, confirm the seeded case study and add a test
     testimonial.

## 11. Decided by Yash vs. Claude's calls

**Yash decided:** custom admin (option B); both Yash and Suresh are admins; admin reached by a
direct URL, no public button; case study published on the site.

**Claude's calls (correct any):** usernames `yash` / `suresh`; Neon + Vercel Blob; PGlite for
local dev; work on a branch until Vercel is ready; homepage sections placed after "NRIs We Serve";
testimonials hidden when empty; up to 6 testimonials / 3 case studies on the homepage; no global
nav bar (links from homepage sections + article header); 30-second freshness; 30-day sessions;
Tiptap editor; Word-import heuristics; seeded case study published by default; slug for the first
case study; DB errors treated like "not configured"; Astro bump to 7.4.x; `/sitemap-index.xml`
redirect.

## 12. Left to the builder

File/module layout; exact CSS for new sections and admin; Tiptap extension set details;
image-resizing implementation; how the dev-only upload route is gated; test tooling choice;
copy for empty states and error messages.
