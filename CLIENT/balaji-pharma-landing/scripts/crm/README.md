# CRM → website sync

The website's product catalogue, trade rates and stock come from the CRM's export folder
(`\\192.168.29.240\apiint`). This folder replaces the old Google Sheet.

```
CRM (SWIL API, several runs a day, 10:00–19:30)
   └─ \\192.168.29.240\apiint\1Products.json + 1Stocks.json
        └─ office sync agent (scripts/crm/sync.mjs, every 15 min)
             ├─ public:  data/brands/<brand>.json  (name, pack, MRP, composition)
             │           → one commit to GitHub when something changed → Vercel redeploys
             └─ private: prices.json (trade rate + stock per product code)
                         → private Turso database (balaji-stock) → served by /api/stock
```

Trade rates and stock never go into the public repo or the static pages.

## What is in the CRM folder

| File | What it is | Used by the website |
|---|---|---|
| `1Products.json` | Product master: 10,910 products. Code, name, packing, MRP, PTR (trade rate), GST, company/division, contents, stock. | **Yes**: catalogue + trade rate |
| `1Stocks.json` | Stock per product code (`FirmId, ProductCode, TotalStock`), about 3,000 rows. | **Yes**: stock |
| `1PartyDetails.json` | Customers: names, addresses, licences, credit terms. | **No, never read** |
| `1OutStanding.json` | Invoice balances per customer (about 95,000 rows, 40 MB). | **No, never read** |
| `1Schemes.json`, `1SalesMan.json`, `1Firms.json` | Schemes, salesmen, firm. | No |
| `1Invoices.json`, `1InvoiceDetails.json`, `1CreditNotes.json`, `DeliveryDetails.json` | Empty: the CRM reports "Invalid JSON" for these fetches. | No |
| `APISettings.json`, `Get*AwacsApiurl.Txt`, `*_Sucess_*`, `*_Error_*` | Settings and status logs of each fetch. | No |
| `Update_AwacsOrder_*.Txt` (about 3,300) | Order-update logs. | No |
| `ADMIN*`, `1AD*`, `3*`, `USER*` files | Older copies of the same exports (Oct–Nov 2026), no longer updated. | No |

Only the `1…` set is refreshed. It is rewritten several times a day during business hours.

## Brands, divisions and products (`crm.config.json`)

- `brands` maps each brand page (URL slug) to the CRM company codes (divisions) it combines: these are **allowed**. For example, Glenmark combines 19 CRM divisions. The mapping follows the owner's Google Sheet (see BRANDS-REVIEW.md at the repo root).
- A brand page lists every product the owner's sheet puts on it (`data/sheet-products.json`, uncoded rows by name) and **adds a product automatically once it is active** in the CRM (has stock, an MRP or a trade rate).
- `productBrand` places single products on the page the sheet files them under, when that differs from their division's page.
- `excludeCompanies` are **not allowed**, so they are never shown (gift items, retired groups, and brands you do not serve).
- **Mixed groups ("Common", COM):** billing keeps many companies' products in one group. That group never gets a page: on every site build, and in `/api/stock`, `companies.mjs` puts each of its products on its maker's page, following `product-companies.json` (brand names, billing code starts, companies that only have products there). This needs nothing on the office machine and holds for every sync. Products whose company is not known show in search without a company and are named in every build log; `content/brands/COMPANY-CHECK.md` holds the list of the last local build.
- Any other CRM company is **waiting for a decision**: it is hidden until you add it to a brand or to `excludeCompanies`.
- Brands with `"companies": []` are no longer in the CRM. Their page keeps the last-known product names and shows "contact us for availability".

`npm run crm:import` (on any machine that can see the share, or from `data/crm-snapshot/` when it can't) updates `data/brands/` locally and writes `data/brands/_import-log.md`: which CRM companies are allowed, not allowed, or waiting for a decision (hidden).

`npm run crm:sheet` re-reads the owner's Google Sheet into `data/sheet-products.json`, the base list every import keeps on the brand pages. Run it after the sheet changes.

## One-time setup

### 1. Turso stock database (private feed)
- A Turso database of its own, `balaji-stock` (not the retailer-accounts database). The office agent keeps one row in table `stock_feed` (created on its first run).
- **Office agent:** `STOCK_DB_URL` + a **Read & Write** token as `STOCK_DB_TOKEN`.
- **Website (Vercel):** `STOCK_DB_URL` + a **Read Only** token as `STOCK_DB_TOKEN`. `/api/stock` reads the row.
- Google Cloud Storage is no longer used (that project's billing is closed). Its old bucket was made private on 15 Dec 2026.

### 2. GitHub token (office agent)
GitHub → Settings → Developer settings → Fine-grained tokens → new token:
- **Repository access:** only `uharshit18/balajipharma`
- **Permissions:** Contents = Read and write
- Give it an expiry date and note when to renew it.

### 3. Office machine (one that is on during business hours and can open the share, ideally the CRM server)
1. Install Node.js 20 LTS or newer.
2. Copy `core.mjs`, `packing.mjs` and `sync.mjs` from this folder to `C:\balaji-sync\`.
3. Create `C:\balaji-sync\run-sync.cmd`. It holds the token: keep it on this machine only and restrict its access.
   ```bat
   @echo off
   set GITHUB_TOKEN=github_pat_xxx
   set STOCK_DB_URL=libsql://balaji-stock-ajainoppo.aws-ap-south-1.turso.io
   set STOCK_DB_TOKEN=<Read & Write Turso token>
   set GITHUB_BRANCH=main
   node C:\balaji-sync\sync.mjs >> C:\balaji-sync\sync.log 2>&1
   ```
4. Test first, writing nothing: run it once with `set DRY_RUN=1` added, then read `sync.log`.
5. Schedule it every 15 minutes (run in an administrator command prompt):
   ```bat
   schtasks /Create /TN "Balaji website sync" /TR "C:\balaji-sync\run-sync.cmd" /SC MINUTE /MO 15 /ST 09:00 /DU 12:00 /F
   ```
   In Task Scheduler, set "If the task is already running: Do not start a new instance".

### 4. Daily full rebuild (fallback)
In Vercel → Project → Settings → Git → Deploy Hooks, create a hook for `main`. Then in GitHub → repo → Settings → Secrets and variables → Actions, add it as `VERCEL_DEPLOY_HOOK_URL`. The workflow `.github/workflows/scheduled-rebuild.yml` calls it at 03:00 IST.

## How an update reaches the site
- **MRP, pack, name or a new product changes:** the brand's file changes, one commit goes in, Vercel redeploys (about a minute), and the page shows the new data and its "Last updated" time.
- **Trade rate or stock changes:** `prices.json` is re-uploaded, and the page shows the new figures within about a minute (cache). No deploy is needed.
