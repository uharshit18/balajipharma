# Final report: www.balaji-pharma.in SEO, speed and data overhaul

Branch `seo-overhaul`, 13 December 2026. Chunks 1–9 are done, and every check from Chunks 2–8 was re-run on the final build (section 2). **Nothing is pushed or deployed yet.** The live site still runs the old code, so its numbers only change after you approve the push and Vercel deploys it.

How this was measured:
- **Final build:** built from the branch and served locally by a small server that applies `vercel.json` the same way Vercel does (headers, redirects, clean URLs, 404s, `/api` functions with a local login database).
- **Live site:** today's production site, measured with the same tools for comparison.
- Business facts all come from `CLIENT/balaji-pharma-landing/site.config.json`, and this report does not repeat them.

## 1. Before and after

### Lighthouse, mobile (median of 3 runs)

Performance score (0–100):

| Page | Live, PageSpeed Insights (Chunk 1, one run) | Live, local Lighthouse today | **Final build, GA4 on** | Final build before GA4 (Chunk 8 / Chunk 5 runs) |
|---|---|---|---|---|
| Home `/` | 71 | 63 | **71** | 81 |
| Brand: Alkem | 68 | 60 | **96** | 93 |
| Brand: Glenmark (475 products) | – | 44 (Chunk 5) | **91** | 97 |
| City: Bhilwara | 57 | 55 | **94** | 95 |
| City: Jaipur | – | – | **94** | 98 |

Final build, other scores and timings:

| Page | Accessibility | Best practices | SEO | LCP | TBT | CLS | Page weight |
|---|---|---|---|---|---|---|---|
| Home | 96 | 96 | 100 | 5.9 s | 182 ms | 0.000 | 1,075 KB |
| Alkem | 96 | 96 | 100 | 2.0 s | 194 ms | 0.001 | 716 KB |
| Glenmark | 96 | 96 | 100 | 2.7 s | 125 ms | 0.002 | 727 KB |
| Bhilwara | 96 | 96 | 100 | 2.5 s | 117 ms | 0.001 | 1,130 KB |

The live site today has accessibility 89–91 and CLS 0.40 on the brand and Bhilwara pages, against 0.000–0.002 in the final build. LCP is 5.1–7.9 s live versus 2.0–2.7 s on brand and city pages.

How to read this:
- **Brand and city pages roughly went from 55–68 to 91–96.** The brand-page goal of Chunk 5 (beat the 68 baseline) is met with a wide margin.
- **The homepage only matches its baseline (71) now that GA4 is on.** Google's script adds about 180 KB and about 100 ms of main-thread work. It loads only after the page has finished loading, so visitors don't wait for it, but Lighthouse still counts it. Before GA4 was switched on, the same page scored 81. The rest of the homepage's weight is its large Unsplash hero photo and the animations.
- **Alkem now lists 1 product,** the only one in the current CRM export, so Glenmark is the fairer brand-page test.
- **Measurement method:**
  - Local Lighthouse 12.8 in headless Edge, mobile, simulated slow 4G, median of 3 runs.
  - GA4's hit requests were blocked during the runs so no test visits reached your reports. Google's script itself still loaded and counts in the scores.
  - PageSpeed Insights can't test the final build until it is deployed (manual step 5).
  - Scores vary by about ±5 between runs.

### Indexing and data

| | Before (AUDIT.md, live site) | After (final build) |
|---|---|---|
| HTML without JavaScript | Every route returned the same 1,764-byte empty shell: one title, no H1, no text, no rows, no JSON-LD | Every page ships its own title, description, H1, text, product rows (up to 100 per brand page) and JSON-LD |
| Pages in the sitemap | 137, all non-www, every `lastmod` 2025-12-20; city, segment and legal pages missing | **152**, all `https://www.`; brand pages carry `lastmod` from their data |
| Canonical tags | Wrong path on 132 brand pages, non-www on the rest | One correct www canonical per page |
| Unknown URL | HTTP 200, then a client-side redirect to `/` (soft 404) | **HTTP 404** with a 404 page |
| non-www → www | 307 (temporary) | **301** (`vercel.json`; live after deploy) |
| Structured data | Trade rate shown as `price`, stock always `InStock`, first 10 products only | WholesaleStore on 152 pages, BreadcrumbList on 151, ItemList of Products (MRP only) on 132 brand pages; **validator.schema.org: 0 errors, 0 warnings** (home, brand index, Glenmark, Jaipur) |
| Product data per brand page | `master-data.json`: 1,869 KB (161 KB brotli) for every visitor, never cached (`?v=Date.now()`) | Only that brand: median **1.4 KB**, largest 42.7 KB, cached 5 min + stale-while-revalidate. Search index (395 KB, 99 KB gzip) loads only when someone focuses the search box |
| Data freshness | About 12 months old (Google Sheet not rebuilding) | From the CRM export, synced every 15 min in business hours once the office agent is set up |
| Products listed | 8,217 rows, composition empty in all | 8,008 products on 132 brand pages; 10,910 searchable. Composition filled for 234 listed products (from the CRM) |
| Trade rate and stock | Public in the JSON file, the page and the JSON-LD | Only for approved, logged-in retailers (`/api/stock`); **0** trade rates in 365 public files |
| Accessibility (axe-core) | 1 critical issue on every page plus serious contrast issues | **0 violations** on 15 pages and the open order list |
| Tracking | None | GA4 (`G-QKJSVDTFBC`) with `click_call`, `click_whatsapp`, `enquiry_submit`, `order_list_send` |
| Main JS bundle | 328.5 KB (108 KB gzip) | 342.8 KB (113 KB gzip): login, order list and analytics added; Fuse replaced by MiniSearch |

## 2. Checks re-run for Chunk 9

All of these passed on the final build (commit `c343779` plus the one fix below).

| Chunk | Check | Result |
|---|---|---|
| 2 | GSTIN appears in one tracked file only | 1 file: `site.config.json` |
| 2 | non-www → www 301, security headers on every path, hashed assets `immutable` for 1 year | Pass (`vercel.json`) |
| 2 | robots.txt points at the www sitemap; sitemap all www | Pass, 152 URLs |
| 2 | og:image on this domain; `tel:` links in E.164 | Pass (3 numbers, all `+91…`) |
| 2 | Privacy, Terms of Sale, Returns pages; licences in the footer | Pass |
| 2 | Unknown URL returns 404 | 404 |
| 3 | Three routes without JavaScript: different titles, H1, rows, JSON-LD | Home, Glenmark (101 table rows), Bhilwara: all pass |
| 4 | CRM unit tests | 30 / 30 pass |
| 4 | Edit one MRP in a copy of the CRM export (JYABBO1042, 137.50 → 138.50) | Importer reports only `abbott-price-list` changed. After a build the Abbott row shows ₹138.5, the JSON-LD offer is 138.5 and "Last updated" moves; other brands keep their date |
| 4 | Import the unchanged export | "brands changed: none" (after the fix below) |
| 5 | Lighthouse on a brand page beats the AUDIT baseline | See section 1 |
| 6 | Anonymous `/api/stock` and `/api/retailers` | 401 and 401 |
| 6 | Trade rates in public files | 0 field names, and no product's own trade rate in 3,148 product records, 2,130 pre-rendered table rows or 1,928 JSON-LD offers (365 files scanned) |
| 7 | Every indexable page in the sitemap; unique titles/descriptions with Bhilwara or Rajasthan; index links to all brands; footer links to top brands | 152 = 152, 0 problems; 132 / 132 brand links |
| 7 | Schema validates | validator.schema.org: 0 errors, 0 warnings on 4 page types |
| 8 | All four GA4 events fire | Confirmed with the real Measurement ID through the real UI (calls, WhatsApp, order list by WhatsApp and by enquiry, contact form). Test hits were caught in the browser and not sent to Google |
| 8 | Accessibility scan | 0 violations of any level |

**Found and fixed in Chunk 9:**
- **Torrent Pharma (Unichem) fingerprint.** It was renamed by hand in Chunk 7, but its fingerprint in `data/brands/_manifest.json` was not updated, so the first real sync would have re-dated that page once. Fixed; the importer now reports no change on the unchanged export.

**Also changed today, before Chunk 9** (commit `c343779`):
- GA4 Measurement ID set. It comes from the existing www.balaji-pharma.in web stream in your Analytics account.
- **Homepage logo strip.**
  - The 26 logos now load from this site instead of 26 other websites, several of which were failing.
  - **16 of the 26 logo links pointed at brand pages that don't exist** (for example `/…/sun-pharma-price-list`). Each now links to the brand's real page.

## 3. Still open (decisions or content only you can provide)

1. **"Authorized distributor" claims.** The homepage meta description, the Bhilwara page and the logo strip heading ("Authorized Distributors for Leading Brands") say you are an authorised distributor or stockist for Cipla, Sun Pharma and 100+ brands. Confirm which companies have actually appointed you, and I'll reword the rest. Note that the catalogue lists Cipla and Sun Pharmaceutical as legacy brands that are no longer in the CRM.
2. **Brand copy:** 0 of 132 brand pages have their 150–300 words yet. `content/brands/STATUS.md` lists them by product count (Healing Pharma, Glenmark, Coman and Lincoln first), and `content/brands/README.md` explains the format. Pages work without it; they just rank better with it.
3. **Policy blanks** in `site.config.json` (shown as visible TODOs on the policy pages): `policies.dataRetentionPeriod`, `policies.nonReturnableItems`, `policies.creditNoteTimeline`.
4. **`billing.exportFormat` says "CSV"**, but the CRM feed is JSON. It is only a label; tell me whether to change it.
5. **Vercel Hobby plan** is for non-commercial use only. This is a business site, so plan on Pro.
6. **Stock photos (updated in Chunk 10):** the homepage no longer uses Unsplash, the pravatar.cc faces or the AI collage, and the catalogue and brand pages no longer load transparenttextures.com. The About, Contact, city and segment pages still use Unsplash photos until there are real photos of the warehouse and team (section 5, decisions).
7. **Large files:** the 6 MB `BANNER-IAMGE.png` is no longer shown anywhere (Chunk 10). It, three other unused 6–7.5 MB PNGs and a 3.4 MB video in `public/assets` still deploy with every build; they can be deleted once you confirm nothing outside the site links to them.
8. **Old data stays in the public git history:** the old `master-data.json` (with trade rates) and the wrong GSTIN in old commits. Removing them means rewriting the repo history, which needs your go-ahead and breaks other clones.
9. **Composition** is filled for only 234 listed products, because the CRM's `Contents` field is mostly empty. Filling it in the CRM makes composition search useful.
10. **Dead code, left in place:**
    - `src/pages/CityPage.tsx` and its `/pharma-wholesaler-:city` route. The server already answers 404 for those URLs, but the code could be removed.
    - `SERVER/backend/` with 2,534 committed `node_modules` files.
11. **Removed API endpoints:** the old `/api/all-data`, `/api/companies`, `/api/company/…` and `/api/stock-status` are gone. The new site doesn't use them; if anything outside the site called them, it will get 404s.
12. **GA4's cost on the homepage:** resolved by the Chunk 10 redesign. With GA4 on, the homepage now scores 97 (section 5), so there is no need to delay Google's script.
13. **Whole-site rebuilds:** Vercel rebuilds the whole site on each data commit (about a minute), not only the changed brand pages. Only changed brand files are committed, so unchanged days cost nothing; true per-page regeneration would need a framework migration (AUDIT.md section 7).

## 4. Manual steps left for you

In order:

1. **Approve the push.** Then sign in to GitHub when Git Credential Manager asks, and I push `seo-overhaul`. Merge it to `main` after step 3 is ready, so the new code never runs without its data feed.
2. **Vercel:** environment variables are already set (Turso, Better Auth, admin email, Google service account). Make sure the service account `GOOGLE_CLIENT_EMAIL` has **Storage Object Viewer** on the bucket `balaji-pharma-stock-data`.
3. **Office sync agent** (`CLIENT/balaji-pharma-landing/scripts/crm/README.md`, "One-time setup"):
   1. A service-account JSON key with **Storage Object Admin** on that bucket, saved on the office PC only.
   2. A fine-grained GitHub token (Contents: read and write, this repo only).
   3. Node.js 20+, the three script files, `run-sync.cmd`, one `DRY_RUN=1` test, then the Task Scheduler entry (every 15 min).
4. **Daily fallback rebuild:** create a Vercel deploy hook for `main` and add it as the GitHub Actions secret `VERCEL_DEPLOY_HOOK_URL`.
5. **After the first deploy:**
   1. Register at `/register` with the admin email, then set `approved = 1` on your row in Turso → `balaji-pharma-auth` → Edit Data → `user` (ACCOUNTS.md). I can do the Turso step for you.
   2. Then check a few things live:
      - PageSpeed Insights on the three pages in section 1.
      - Google Search Console: submit `https://www.balaji-pharma.in/sitemap.xml`.
      - GA4 → Realtime, to confirm visits and the four events arrive.
      - One test order list by enquiry, to confirm the email reaches you.
6. **Content when you can:** the open items 1–4 above.

## 5. Chunk 10: UI/UX update (from the UI/UX audit doc)

Source: the "Balaji Pharma UI/UX audit and premium upgrade plan" doc (20 findings, a page-by-page redesign, a design system, 8 retailer features and QA gates). All work is on `seo-overhaul`, on the current stack (no framework change, no paid service).

### Before and after

| Measure | Audit (13 Dec) | Now |
|---|---|---|
| Lighthouse mobile, home (GA4 on) | 71 | **97** |
| Lighthouse mobile, Alkem / Glenmark / Bhilwara / Jaipur / catalogue | 96 / 91 / 94 / 94 / – | **98 / 93 / 97 / 96 / 96** |
| Lighthouse accessibility (6 pages) | 96 | **100** |
| Home length, 390×844 phone | 13.0 screens | **6.4** |
| Home length, 360×800 / 320×568 | 14.1 / 20.5 | **6.9 / 10.4** |
| Text under 12 px (home) | 24 | **0 on 6 pages × 12 sizes** |
| Tap targets under 24 px (home) | 7 | **0 on 6 pages × 12 sizes** |
| Order list reachable at 768–1279 px | no | **yes, at every width** |
| Serious/critical axe issues (WCAG 2.2 AA) | – | **0 on 6 pages × 12 sizes** |
| Main JS (gzipped) | 108 KB | **102.8 KB** |
| Fonts | 5 WOFF files from Google | Inter Variable WOFF2, self-hosted |

Glenmark's LCP is 2.6 s against the 2.5 s budget; everything else is inside the budgets.

### What changed, by audit finding

- **1 Order list on tablets:** order-list and search buttons in the compact header at every width; a summary pill ("5 products · 12 units · Review and send") on tablets and desktops.
- **2–3 Alkem, Sun Pharmaceutical, blank MRPs:** checked against the CRM export: not an import bug. Alkem has 1 product in the export (MRP 0), Sun Pharmaceutical is not in the CRM, and the 41 Abbott rows have MRP, trade rate and stock all 0. Pages now say "On request" instead of "—", and brands with fewer than 5 products show "Ask for the full range on WhatsApp".
- **4 Mistyped brand URL:** shows the real 404 page (status 404) instead of the brand template.
- **5 Long homepage:** six sections: hero with search, brand strip, how ordering works, why us, coverage, testimonial + contact. The corporate profile moved to /about; licences are on /compliance and in the hero card.
- **6–7 Search and calls to action:** hero search box (works before scripts load) and "Order on WhatsApp"; global search with Ctrl+K or "/" (full screen on phones), grouped into brands and medicines, with recent searches and an Add button on each result; the catalogue header shrinks while searching.
- **8 A–Z filter:** one scrollable line that stays under the header. Brand tiles: 3 per row on phones, 6 on desktop.
- **9 Brand logos:** one strip of equal tiles that pauses on hover/focus, with a Pause button; it does not move under reduced motion.
- **10–11 Text and tap targets:** 12 px minimum everywhere; footer links, social icons and header buttons enlarged.
- **12, 20 Price list:** compact rows, sticky search bar and column headers, sortable Product and MRP, pack under the name on phones, ₹137.50 format in tabular figures, a − 1 + stepper after the first Add, and an "Added … × 2 · View list" toast instead of opening the list each time.
- **13 Contradictory copy:** "over 16 years" now comes from the founding year (18+).
- **14 Imagery:** no stock photo, faces or AI collage on the homepage; the hero shows a licence card built from site.config.json.
- **15 Navbar subtitle:** no longer cut off (hidden below 400 px wide, where it cannot fit).
- **16 Motion and focus:** reduced-motion respected (framer-motion and CSS), a visible focus ring on every control, a "Skip to main content" link, no endless floating badges.
- **17 Design drift:** tokens in tailwind.config.js (ink, muted, surface, line, success, danger; 2 radii; 3 shadows; 3 durations) used by all new and rewritten components; 2 dark full-width sections per page (hero, footer).
- **19 Fonts:** Inter Variable WOFF2 self-hosted via @fontsource-variable/inter.
- **Brand names:** 9 spelling mistakes fixed in display names (for example "Aimill Pharama" → "Aimil Pharma", "Laboratries" → "Laboratories"); URLs are unchanged. The 7 regenerated brand files show "Last updated: 13 Dec".

### Retailer features

- **Done:** global search; stepper and summary; shop details saved on the device; "Repeat last order" (guests, on the device); bottom sheet on phones with half and full heights, drawer on larger screens; confirmation with the item list; GA4 events `search` and `order_list_add` added; print / save as PDF of a price list for approved retailers; installable as an app (manifest and icons; no offline cache, so prices are never stale).
- **Not done:** repeat order stored on the server for logged-in retailers, and In stock / Low / Out badges (approved retailers already see the stock quantity; a "Low" threshold is your choice). Salt/substitute search waits for composition data (open item 9).

### QA gates added

- `npm run test:ui`: Playwright on 12 device sizes (320 to 1920 px). It checks no sideways scroll, no text under 12 px, no tap target under 24 px, 0 serious/critical axe issues, the order list on screen at every width, search → add 2 → send, Ctrl+K, the 404, and home ≤ 7 screens on 360–412 px phones. Result: **118 passed, 0 failed**; 14 are skipped on purpose (Ctrl+K on phones, the length check on very short screens).
- `lighthouserc.json` + `.github/workflows/ui-qa.yml`: on every pull request, mobile Lighthouse (median of 3) must reach performance 90, accessibility 95, LCP 2.5 s, CLS 0.05. Reports stay in the workflow artifacts, nothing is published. Glenmark's 2.6 s LCP may trip the LCP gate.
- The Chunk 2–7 checks re-ran clean: 0 problems, 30/30 CRM tests, 152 pages = 152 sitemap URLs, no trade rate in any public file.
- Not covered: real phones (one Android and one iPhone spot check before deploy), screenshot-comparison baselines (generate them in CI once, since they differ by operating system).

### Chunk 10 fixes after review (14 Dec)

You found the desktop navbar overlapping at wide screens. Cause: above 1536 px it also showed the phone number and the "Ctrl K" hint inside a 1,280 px container, with nothing stopping labels from wrapping. My first tests checked text size and tap targets but not overlap or wrapping, and never at 1536 px.

- **Navbar:** every label stays on one line; the phone is a 44 px icon button (number in its label and tooltip); "Ctrl K" only from 1536 px. The new header test (`tests/ui/layout.spec.ts`) checks 79 widths from 320 to 2560 px, top and scrolled, on three page styles: no overlap, no wrapped label, nothing past the edge. Against the old navbar it fails at 1536 px with exactly the wrapping in your screenshot; against the new one it passes.
- **Homepage hero:** the warehouse background photo is back at the same 20% opacity and gradients, and the original collage is back on the right, as WebP copies of `BANNER-IAMGE.png` (36–96 KB instead of 6 MB). The two badges stay; they no longer bob up and down.
- **Found by re-auditing every page:**
  - 10 Unsplash photos on the About, city and segment pages had been deleted by Unsplash (404), so most city heroes showed a broken-image icon. This was also broken on the live site. They now use working photos the site already had.
  - The 404 page's navbar was white text on a white page; it now has a dark header band.
  - City buttons on Ajmer, Beawar and Chittorgarh had white text on light green or amber (3.2–3.8:1); they are now darker (5:1 or better). The admin approve button had the same issue.
  - Text spilled out of its box on Compliance (GSTIN) and Udaipur at 320 px.
  - The Glenmark price list scrolled sideways at 320 px.
  - About's "Contact Us Today" button did nothing; it now opens /contact.
  - The phone menu had a button inside a link.
  - About downloaded 5.6 MB: the video now loads only on play, the journey images are WebP, and the endless zoom and whole-page fade are gone. 2,000 px hero photos on About and the city pages are now 1,200 px WebP.
- **Tests now cover every page:** final run 494 passed, 0 failed, on 25 pages × 18 screen sizes (320 to 2560 px, including 1536, 1600, 1680 and an 834 px iPad), plus checks for text spilling out of its box and for images that fail to load.
- **BackstopJS** (github.com/garris/BackstopJS, chosen via DeepWiki): `npm run visual:reference` then `npm run visual:test` captures all 25 pages at 12 sizes and opens a side-by-side report; `npm run visual:approve` accepts a change. Final run: 336 of 336 captures match (one Glenmark reference taken 3 px off was re-captured).
- **Lighthouse mobile (median of 3, GA4 on):** home 89–91 (97 without the background photo you asked for), About 83 (was 68), Bhilwara 91, Jaipur 92, Glenmark 93, catalogue 94; accessibility 100 on all.
- **For checking by eye:** Responsively App (github.com/responsively-org/responsively-app) shows one URL on many devices side by side; it is a desktop app with no automation, so it is not part of the tests.

### Decisions for you (from the audit doc)

1. Are Alkem (1 product) and Sun Pharmaceutical (not in the CRM) correct in Unisolve?
2. A half-day photo shoot (warehouse, dispatch, team) to replace the remaining stock photos on About, Contact and the city pages.
3. Keep blue #2563EB (kept for now).
4. The 4.8 Google rating stays as a fixed number from site.config.json; remove it or keep it?
5. shadcn/ui was not added: the drawer, toast and search were built in the site's own code to keep the bundle small. Say if you still want it.
6. Hindi labels for retailers.
7. The brand strip heading no longer says "Authorized distributors" (it says "Leading brands we supply"), pending open item 1.
8. My UI test runs before the GA fix sent a few hundred page views from host 127.0.0.1 to your GA4 property on 13–14 Dec. The tests now block GA; filter that hostname out if it shows in reports.
