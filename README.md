# India Saathi

Marketing site for **India Saathi** — a Mumbai-based NRI India Desk offering end-to-end property,
asset closure, taxation/repatriation, legal, and society-representation services for NRIs.

Live at [indiasaathi.com](https://indiasaathi.com).

## Stack

- [Astro](https://astro.build) — every public page is prerendered; zero client JS except the
  contact dialog
- [Keystatic](https://keystatic.com) — admin panel for testimonials and case studies (the only part
  that runs on the server, via the Vercel adapter)
- Plain CSS with custom properties (`src/styles/`) — no framework
- Deployed on [Vercel](https://vercel.com) from the `main` branch

## Structure

- `src/data/` — all site copy (services, contact info, markets). Edit here first for content changes.
- `src/components/` — one component per brochure section (`Header`, `PropertySale`, `ServiceCard`,
  `AssetCard`, `Taxation`, `WhyUs`, `Footer`, `ContactModal`, …)
- `src/styles/brochure.css` — the full visual design, ported from `reference/brochure.html`
  (the original static template) with responsive breakpoints added.
- `src/content/testimonials/*.json`, `src/content/case-studies/*.mdoc` — admin-managed content
  (edited through the admin panel; schemas in `keystatic.config.ts` and `src/content.config.ts`).
- `public/images/case-studies/` — photos uploaded through the admin panel.
- `reference/brochure.html` — the original single-file template this site is built from. Kept for
  reference; not served.

## Development

```bash
npm install
npm run dev       # http://localhost:4321 — admin at /keystatic edits files on disk
npm run build      # Vercel build output in .vercel/output/
```

## Adding / reordering sections

Sections are composed in `src/pages/index.astro`. To add a new section: create a component in
`src/components/`, add its data to `src/data/services.ts` (or a new data file), then drop the
component into `index.astro` in the position you want. Styling tokens (`--navy`, `--gold`, etc.)
live in `src/styles/base.css`.

## Managing testimonials and case studies (admin panel)

Open **[indiasaathi.com/admin](https://indiasaathi.com/admin)** (not linked from the site) and sign
in with GitHub. Admins: Suresh (the `indiasaathi` GitHub account) and Yash (`dager23`).

- **Testimonials** → **Add** → client name (as it should appear, e.g. "R. Mehta"), location,
  optional service, the quote → **Create**. Untick "Show on website" to hide one without deleting.
  The homepage shows the 6 newest; the section is hidden while there are none.
- **Case Studies** → **Add** → title, a one-or-two-sentence summary (shown on cards and in Google),
  optional cover photo, and the article. Paste from Word works; use the toolbar's **Paragraph**
  menu to turn bold lines into headings. Tick **Show on website** when ready, then **Save**.
  The homepage shows the 3 newest; all are listed at `/case-studies`.

Every save is committed to this GitHub repo and Vercel redeploys automatically — changes are live
in about a minute. Everything is in git history, so any edit can be undone.

The admin signs in through Keystatic Cloud (free for up to 3 users). The project it uses is set in
`keystatic.project.mjs`; while that's empty, `/keystatic` shows "not enabled" on the live site.

See [DEPLOY.md](./DEPLOY.md) for deployment, DNS and admin setup.
