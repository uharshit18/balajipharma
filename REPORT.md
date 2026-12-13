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
6. **Hotlinked photos:**
   - The hero and city photos load from Unsplash.
   - The "trusted by" avatars come from pravatar.cc, a random-face service: these are not your customers.
   - Two background patterns load from transparenttextures.com.

   Self-hosting them, or replacing the avatars, would remove those third-party dependencies.
7. **Large images on desktop:**
   - The homepage hero side image (`/assets/BANNER-IAMGE.png`) is a 6 MB PNG. Phones don't load it, but desktop visitors do; a WebP of about 100 KB would look the same.
   - Three unused 6–7.5 MB PNGs and a 3.4 MB video in `public/assets` deploy with every build.
8. **Old data stays in the public git history:** the old `master-data.json` (with trade rates) and the wrong GSTIN in old commits. Removing them means rewriting the repo history, which needs your go-ahead and breaks other clones.
9. **Composition** is filled for only 234 listed products, because the CRM's `Contents` field is mostly empty. Filling it in the CRM makes composition search useful.
10. **Dead code, left in place:**
    - `src/pages/CityPage.tsx` and its `/pharma-wholesaler-:city` route. The server already answers 404 for those URLs, but the code could be removed.
    - `SERVER/backend/` with 2,534 committed `node_modules` files.
11. **Removed API endpoints:** the old `/api/all-data`, `/api/companies`, `/api/company/…` and `/api/stock-status` are gone. The new site doesn't use them; if anything outside the site called them, it will get 404s.
12. **GA4's cost on the homepage** (section 1):
    - The option is to load Google's script only on the first scroll or tap, with a time limit.
    - That would win back most of the 10 points, but GA4 would then miss some visitors who leave without touching the page.
    - Your call; nothing is changed now.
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
