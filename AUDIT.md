# AUDIT: balaji-pharma.in (Chunk 1, read-only)

- **Date:** 2026-12-12
- **Repo:** branch `main`, HEAD `105d3ec` (last commit 2026-03-15)
- **App folder:** `CLIENT/balaji-pharma-landing`
- **Live site checked:** https://www.balaji-pharma.in

No code was changed for this audit. On purpose, this file does not repeat any business fact (GSTIN, phone numbers, address) in full. Chunk 2 moves those into one config file, and its check ("the GSTIN appears in one file only") has to pass. The GitHub repo is **public**, so everything in it, this file included, is public.

---

## 0. Decisions needed before Chunk 2

1. **The FACTS block is empty.** Each fact below will be a visible `TODO` until you fill it in. The live site contradicts itself on several of them, so I can't take the values from the site either:

   | Fact | What the site says today | Where |
   |---|---|---|
   | GSTIN | **Two different numbers.** They differ at characters 8–11 (`…0922…` vs `…9122…`). | `…9122…` in `App.tsx`, `Footer.tsx`, `BhilwaraCity.tsx`, `Compliance.tsx`. `…0922…` in `BusinessDetails.tsx` (shown on the homepage). |
   | Founding year | "since 2008" (4 files), "since 2010" (`About.tsx` meta), "15+ years", "16+ Years" | several |
   | Brand count | "75+" (`index.html`), "100+" (9 places) | several |
   | Retailer count | "500+" (5 places), "1000+" (Jaipur page) | several |
   | Drug licence 20B/21B | **Placeholder `20B/21B-12345`** shown publicly on `/compliance` | `Compliance.tsx` |
   | Phones | Mobile in `constants.tsx`. Landline hard-coded in `Navbar.tsx` (×2) and `Footer.tsx`, in 3 different formats. | — |
   | Email | One Gmail address in `constants.tsx` | — |
   | Address | "B-6, Fateh Tower…" hard-coded in 6 files | — |
   | Profile URLs (sameAs) | `facebook.com/balajipharma` and `linkedin.com/company/balajipharma` in JSON-LD. Footer social icons link to `#`. | `App.tsx`, `Footer.tsx` |
   | Other claims with no source | "Team 50+", "Ann. Turnover", a hard-coded Google rating of **4.8**, testimonials that use Unsplash stock photos and `i.pravatar.cc` avatars, and **two named customers** in the Bhilwara page meta description | `Home`/`BusinessDetails`, `GoogleReviewsBadge.tsx`, `constants.tsx`, `BhilwaraCity.tsx` |

   For a licensed drug wholesaler, a wrong GSTIN and a placeholder licence number are the most urgent. Please confirm the correct values.

2. **Hosting** is **Vercel**. The response headers say `Server: Vercel`, and the project's Root Directory is `CLIENT/balaji-pharma-landing` (from a function stack trace).
3. **Billing export.** Prices come from a **Google Sheet with one tab per brand**. Stock comes from an office PC, where a "CRM" writes `E:\us16\stocksjson.txt` (JSON rows `FirmId, ProductCode, TotalStock`) and a scheduled script uploads it to a GCS bucket every hour. Please name the billing software and say which file it exports (CSV, Excel, or this JSON).
4. **Net rate and stock behind a login (yes/no).** Today the sale rate and stock quantity of every product are public in the JSON file, in the rendered page and in the JSON-LD.
5. **Working folder.** Windows can't run the build tools (esbuild) from this session's folder because its path is too long (`spawnSync … ENOENT`). I measured the build from a copy in a short temporary path. For Chunks 2–9 the working copy needs a short path, for example `C:\Users\Owner\balajipharma`.

---

## 1. Framework, router, build, hosting

| Item | Finding |
|---|---|
| Framework | React 18.2 + TypeScript 5, single-page app (`<div id="root">`, `createRoot`) |
| Router | `react-router-dom` 6 with `BrowserRouter`. Routes are in `src/routes.tsx`, and every page is `React.lazy`. |
| Head tags | `react-helmet-async`, client-side only |
| Build tool | Vite 5. **There are two config files:** `vite.config.js` is the one Vite loads, and `vite.config.ts` (with a `vendor` manualChunks split) is **ignored**. |
| Build script | `node scripts/build-data.cjs && tsc && vite build`. `tsc` passes. |
| Data step | `build-data.cjs` reads the Google Sheet with a service account (`GOOGLE_CREDENTIALS_JSON` or `GOOGLE_APPLICATION_CREDENTIALS`) and writes `public/master-data.json` and `public/sitemap.xml`. **With no credentials it exits 0 silently**, and the committed JSON ships. |
| Styling / libs | Tailwind 3, framer-motion, gsap (dependency), fuse.js, EmailJS (contact form), `@vercel/analytics` |
| Hosting config | `vercel.json` has only one rewrite: everything except `/api/*` goes to `/index.html`. There are no `headers` and no `redirects`. |
| Serverless | `api/all-data.js` is **broken on live**: `google` is used but never imported, so it returns 500. Its error response **leaks a stack trace and metadata about the private-key env var** (length, prefix, format). `api/stock-status.js` returns 500 `FUNCTION_INVOCATION_FAILED` on live. Also present: `api/companies.js`, `api/company/[sheetName].js`, `api/test.js`. |
| Other code | `SERVER/backend` (Express + `generate-static-json.js`) with **2,534 committed `node_modules` files**. Root-level Python helpers, including an older `generate_sitemap.py`. |
| Repo clutter | `_backups/`, `src_backup_s2/`, `src_backup_s3/` (about 1 MB of old copies), `src/New Text Document.txt`. `public/` is **39 MB**: four PNGs of 6–7.5 MB each plus a 3.4 MB `video.mp4` deploy with every build. |
| Live vs repo | A local build of HEAD gives the same CSS hash and almost the same main JS (328.45 KB in both), but the main JS hash differs, and HEAD has 5 lazy chunks that live doesn't (Privacy, Terms, Features, Testimonials, CoverageArea). **Live is probably an older commit or a manual deploy.** Check under Vercel → Deployments. |
| Secrets | I scanned every revision outside `node_modules` and found **no private-key material**. The keys live in Vercel env vars (`GOOGLE_PRIVATE_KEY`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_CREDENTIALS_JSON`). Committed but not secret: the Google Sheet ID (2 files) and the EmailJS service, template and public key (public by design; move them to env in Chunk 2). The committed `.env` files hold only a commented-out `VITE_API_URL`. |

## 2. Titles, meta tags and JSON-LD

- **`index.html`** has one static title, description, `og:image` and favicon for every URL. The `og:image` is on **`balajipharma.com`, a different domain**. There are 6 `preconnect`s, including `i.pravatar.cc` and `transparenttextures.com`.
- **Per route,** each page renders `<SEOHead>` (Helmet) with its title, description, keywords, canonical, OG/Twitter tags and a JSON-LD string. City pages write Helmet tags inline. All of this exists **only after JavaScript runs.**
- **Global JSON-LD** is `WholesaleStore` in `App.tsx`: address, geo, hours, GSTIN, unverified sameAs, and `telephone` in display format rather than E.164.
- **Brand pages** add BreadcrumbList, Brand and Product JSON-LD for the first 10 products, with `price` set to **`saleRate` (the trade rate)** and `availability` **always `InStock`**.
- **Canonical tags are wrong almost everywhere:**

  | Route(s) | Canonical today | Problem |
  |---|---|---|
  | 132 brand pages | `https://balaji-pharma.in/<slug>` | The `/wholesale-medicines/pharmaceutical-brands/` path is missing, so the canonical points at a URL that doesn't exist (the app redirects it to `/`) |
  | 10 `/pharma-distributor-*` pages | `https://balajipharma.com/city/<city>` | **Different domain** |
  | `/pharma-wholesaler-:city` | `https://balajipharma.com/pharma-wholesaler-<city>` | **Different domain** (13 balajipharma.com references in total) |
  | Everything else | `https://balaji-pharma.in/...` | Non-www, which 307-redirects to www |

- **With JavaScript disabled, every route returns the same 1,764-byte shell:** the same title, an empty root `div`, and no H1, body text, table rows or JSON-LD.

## 3. Where product data comes from

| Source | Size | Rows | Caching |
|---|---|---|---|
| `/master-data.json` (committed in `public/`, built from the Google Sheet) | **1,869,294 B raw**, 161 KB over the wire with brotli | **8,217 products, 132 brands** | Fetched with `?v=Date.now()`, so it is never reused. Served `max-age=0, must-revalidate`. |
| `/assets/ADMINStocks.json` (stock fallback) | 184,012 B, 15 KB brotli | 2,802 rows (`FirmId, ProductCode, TotalStock`) | Same cache-busting. Last modified 2026-12-07. |
| GCS bucket `balaji-pharma-stock-data/ADMINStocks.json` (first choice for stock) | — | — | **403 on live**, so the browser falls back to `/api/stock-status`, which returns 500, then to the static file |
| `/api/all-data` (live fallback for products) | — | — | **500 on live** |

- **The data is about 12 months old.** `lastUpdated` is **2025-12-20**, the live file and the committed file are byte-identical, and every sitemap `lastmod` is 2025-12-20. Builds have not been refreshing from the Sheet.
- **Every brand page downloads the whole 1.9 MB file**, then the stock file, builds a Fuse index over all 8,217 products, and copies the whole dataset into `localStorage` (about 1.9 MB, which risks the storage quota on low-end phones).
- **Fields:** `productName, mrp, saleRate, packing, division, productCode, composition, brandName, brandSlug`. Column names are guessed by `normalizeHeader()`, which is **duplicated with different rules** in `api/_utils.js` and `scripts/build-data.cjs`.
- **Data quality:** composition is empty in **8,217 of 8,217** rows, so composition search has nothing to search. MRP is empty or 0 in 3,554 rows, sale rate in 4,262, product code in 481. There are **985 distinct pack strings** (`1X10`, bare `10`, `0`, …).
- **Rows per brand:** median 32, maximum 768. **7 brands have more than 200 rows.**
- **Duplicate brand URLs:** for **12 brands** whose sheet name ends in punctuation, the sitemap URL (`…-pvt-ltd-price-list`) and the app's internal slug (`…-pvt-ltd--price-list`, with a double hyphen) differ. Both URLs work today, through fallback matching, and show the same products, so each is a live URL with duplicate content.
- **Brand slugs carry typos from the sheet tab names** (`aimill-pharama`, `akumentis-healthcere`, `adonis-laboratries`, `ikon-rememdies`). They are live URLs, so they stay (rule 4). Only display names can be corrected.

## 4. Every route

| Route | Count | In sitemap | Notes |
|---|---|---|---|
| `/` | 1 | yes | |
| `/about`, `/contact`, `/compliance` | 3 | yes | |
| `/wholesale-medicines-rajasthan` | 1 | yes | Brand index ("Our Brands") |
| `/wholesale-medicines/pharmaceutical-brands/:slug` | 132 (+12 duplicate slugs) | 132 | |
| `/pharma-distributor-{bhilwara, jaipur, chittorgarh, ajmer, udaipur, jodhpur, kota, kishangarh, beawar, bundi}` | 10 | **no** | Hand-written pages |
| `/medical-distributor/{hospital-pharmaceutical-supply, pharmaceutical-wholesale-retailers}` | 2 | **no** | Any other value renders a generic default page |
| `/privacy-policy`, `/terms-of-service` | 2 | **no** | |
| `/pharma-wholesaler-:city` | unlimited | no | **Any text renders a page**, so there is an infinite supply of thin pages. Nothing links to it. |
| `*` (anything else) | — | — | Client-side redirect to `/` with HTTP 200 (soft 404) |

That makes **151 real pages** (5 + 132 + 10 + 2 + 2), of which the sitemap lists 137.

## 5. Crawl hygiene (live)

| Check | Result |
|---|---|
| `robots.txt` | `Allow: /`, but the `Sitemap:` line points to the **non-www** host |
| `sitemap.xml` | 137 URLs, **all non-www** (each one redirects), every `lastmod` 2025-12-20. Missing the 10 city pages, 2 segment pages and 2 legal pages. Only regenerated when the Sheet credentials work. |
| Canonical tags | See section 2: wrong path on 132 brand pages, wrong domain on 13 references |
| 404 behaviour | Unknown URLs return **200** with the app shell, then redirect to `/` in the browser (soft 404) |
| http → https | 308, correct |
| non-www → www | **307 Temporary** (should be a permanent 301/308). www is the host that actually serves the site, but canonicals, sitemap, robots and schema all say non-www, which contradicts it. |
| Security headers | Only `Strict-Transport-Security`. **Missing:** CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` / `frame-ancestors`. |
| Hashed assets | `/assets/index-*.js` and `.css` are served **`max-age=0, must-revalidate`**, with no long-lived caching |
| Search Console | A Google verification file is present (`public/google377dfd8bea2bcc92.html`) |

## 6. Performance baseline

### Bundle sizes (the local build of HEAD matches live)

| File | Raw | gzip |
|---|---|---|
| `index-*.js` (React, ReactDOM, router, Helmet, framer-motion, Fuse, analytics) | 328.5 KB | 108.0 KB (brotli 112 KB on live) |
| `index-*.css` | 68.6 KB | 11.3 KB |
| `RajasthanMap-*.js` (home) | 79.7 KB | 30.3 KB |
| `logoMap-*.js` (search service + logo map, used by brand pages) | 42.5 KB | 12.9 KB |
| `Home-*.js` | 29.2 KB | 9.1 KB |
| `BrandPriceList-*.js` | 24.9 KB | 6.8 KB |
| `About-*.js` | 23.8 KB | 6.7 KB |
| City pages (each) | 7.2–11.0 KB | 2.2–3.0 KB |
| **Data:** `master-data.json` | **1,869 KB** | 161 KB (brotli) |
| **Data:** `ADMINStocks.json` | 184 KB | 15 KB (brotli) |

### Lighthouse mobile scores

These come from **PageSpeed Insights** (pagespeed.web.dev): Lighthouse 13.7.0, emulated Moto G Power, slow 4G, captured 2026-12-12 16:56 IST, one run per page.

| Page | Perf | A11y | Best Pr. | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---|---|---|---|---|---|---|---|
| Home `/` | **71** | 91 | 96 | 100 | 0.9 s | 3.5 s | 0 ms | 0.40 | 4.1 s |
| Brand `/wholesale-medicines/pharmaceutical-brands/alkem-price-list` | **68** | 90 | 96 | 100 | 0.9 s | 4.1 s | 0 ms | 0.40 | 2.5 s |
| City `/pharma-distributor-bhilwara` | **57** | 89 | 96 | 100 | 0.9 s | 6.7 s | 0 ms | 0.412 | 2.6 s |

- These are single runs. The anonymous PageSpeed API quota was used up for the day, and local Lighthouse could not launch a browser in this environment. Expect about ±5 points of noise. Chunks 5 and 9 will re-run the same tool three times and use the median.
- **A CLS of 0.40 on every page is the biggest lever,** with LCP from Unsplash hero images second.
- **SEO 100 is misleading.** Lighthouse executes JavaScript, but social previews, most crawlers and Google's first pass see only the identical empty shell.
- There is no real-user (CrUX) data yet: PageSpeed reports "No Data" because traffic is low.

---

## 7. Recommendation for Chunks 3–5: pre-render in place, don't migrate

**Recommendation:** keep Vite, React Router and Vercel, and add a build-time pre-render step. **No framework migration.**

**Why:**
- All 151 pages are known at build time, from the route list plus the brand data.
- URLs must not change (rule 4).
- The app already has a per-page `<SEOHead>` component.
- A Vite SSR pre-render is a small, self-contained addition (`src/entry-server.tsx` plus `scripts/prerender.mjs`) and needs **no new runtime dependencies**. `react-dom/server`, `react-router-dom/server` (`StaticRouter`) and the server context in `react-helmet-async` are already installed.

**Chunk 3 (pre-rendering):**
- Build a server bundle (`vite build --ssr src/entry-server.tsx`). For every route, render the HTML with Helmet tags and JSON-LD, inject it into the `index.html` template, and write `dist/<route>/index.html`. On the client, switch to `hydrateRoot`.
- Pages get their data as props at build time instead of from a `useEffect` fetch.
- **Changes needed:**
  - Make `searchService` safe to import outside a browser (it touches `localStorage` and `window`).
  - Render framer-motion entrance animations visible by default, so text isn't stuck at `opacity: 0` without JavaScript.
  - Import routes eagerly in the server entry.
- **On Vercel,** files are served before rewrites, so `/about` will get `about/index.html` and the SPA rewrite stays as the fallback for anything unknown. I'll set `trailingSlash: false` and verify that **no URL starts redirecting**.
- The 12 duplicate brand slugs get pre-rendered too, with a canonical pointing to the sitemap version.

**Chunk 4 (auto-update pipeline):**
- Write an importer for the billing export (format still to confirm; see section 0), with the column mapping in config.
- It writes `data/brands/<slug>.json` plus a manifest of content hashes, so changed brands are listed per import, and commits only when something changed.
- A GitHub Action (scheduled, plus on demand) runs the import and triggers a Vercel deploy hook.
- **One deviation for your approval:** Vercel deploys are atomic, and Vite has no incremental static regeneration (ISR), so "rebuild changed pages only" will work like this:
  - Only changed brand data files are rewritten and committed.
  - Every deploy re-renders all 151 pages, which takes seconds.
  - A daily scheduled full rebuild is the fallback.

  True per-page regeneration would need Next.js (see "Alternative" below).
- The office PC (or the billing software) must push the export to somewhere the Action can read: a GitHub repo path, or the existing GCS bucket. Credentials stay in env vars.

**Chunk 5 (product list speed):**
- **Data loading:**
  - Ship one JSON file per brand with only the columns the list shows (median about 32 rows, a few KB).
  - The first rows are already in the pre-rendered HTML.
  - Remove the `?v=Date.now()` cache-busting and the 1.9 MB `localStorage` copy.
- **Search:**
  - A compact search index (brand, product, composition once that column has data) loads on first focus, with debounced input.
  - Paginate the 7 brands with more than 200 rows.
- **Layout and caching:**
  - Fix CLS with reserved image and logo sizes, fixed-height skeleton rows, and no layout-shifting entrance animations.
  - Serve data JSON with `s-maxage` and `stale-while-revalidate`, and hashed assets as `immutable`.
  - Load the Rajasthan map (80 KB) lazily, below the fold.

**Alternative (not recommended unless you want true per-page regeneration):** migrate to Next.js (SSG + ISR) or Astro. That means rewriting about 30 pages and the routing for a feature Vercel deploy hooks mostly cover. Per rule 5, I won't do this without your explicit go-ahead.

## 8. Other issues noted for later chunks

- **Security:** `/api/all-data` leaks error internals (fix or remove it in Chunk 2). CORS on `/api` is `*` with credentials allowed.
- **Accessibility:** scores of 89–91. The icon-only social links point to `#`.
- **Copy:** the brand-page WhatsApp message reads "Hi Balaji form…" (should be "from").
- **Cart:** it sends shop name and drug licence through WhatsApp. That's fine, but there is no on-screen confirmation yet (Chunk 8).
- **Repo hygiene:**
  - Remove the committed `SERVER/backend/node_modules`, the three backup folders and the 6–7.5 MB PNGs (WebP copies already exist).
  - Merge the two Vite configs.
  - These are cleanups, done only with your OK.
