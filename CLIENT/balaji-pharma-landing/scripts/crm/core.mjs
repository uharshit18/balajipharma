// CRM import core: plain Node, no npm packages (also runs on the office sync machine).
// Reads the CRM product + stock exports, splits them into
//   public  - one file per brand (name, pack, MRP, composition)  -> committed, built into the site
//   private - trade rate (PTR) + stock per product code           -> private storage, served by /api/stock
// Which companies are shown (crm.config.json):
//   allowed  - listed under a brand's "companies": its products appear on that brand page
//   blocked  - in "excludeCompanies" (brands no longer served, gifts, junk): never shown
//   pending  - any other company (new in the CRM): NOT shown until it is allowed or blocked
// Every import writes _import-log.md listing all three, so nothing is published or hidden silently.
// Which products of an allowed company are listed: every product the brand page already lists,
// plus any product that is active (stock, MRP or trade rate).
import crypto from 'node:crypto';
import { normalisePack } from './packing.mjs';

const num = (v) => {
    const n = Number(String(v ?? '').replace(/,/g, '').trim());
    return Number.isFinite(n) ? n : 0;
};
const sha1 = (value) => crypto.createHash('sha1').update(JSON.stringify(value)).digest('hex');

export const parseExport = (text) => JSON.parse(String(text).replace(/^﻿/, ''));

/** How data/brands files are written (same bytes from the local import and the office agent). Text (the log) as is. */
export const serialise = (obj) => (typeof obj === 'string' ? obj : `${JSON.stringify(obj, null, 1)}\n`);

/**
 * @param config        crm.config.json
 * @param productsRows  parsed products export
 * @param stockRows     parsed stock export
 * @param previous      previous manifest ({ brands: { slug: { hash, updatedAt, ... } } }) or null
 * @param sheet         data/sheet-products.json ({ slug: { codes, items } }) or null: the owner's sheet, always listed
 * @param now           ISO time stamped on brands whose public data changed
 * @param syncedAt      ISO time of the CRM export (stock file time), stored with private data
 */
export function buildCatalog({ config, productsRows, stockRows, previous, now, syncedAt, sheet = null }) {
    const col = config.columns;
    const excluded = new Set(config.excludeCompanies || []);
    const brandOf = new Map();
    for (const [slug, b] of Object.entries(config.brands)) for (const code of b.companies) brandOf.set(code, slug);

    const stock = new Map(stockRows.map((r) => [String(r[col.stockCode]).trim(), num(r[col.stockQty])]));

    const prevBrands = previous?.brands || {};
    // Listed for good: what the page listed before, plus every code the owner's sheet puts on it.
    const listedBefore = new Map(Object.entries(prevBrands).map(([slug, b]) => [slug, new Set(b.codes || [])]));
    for (const [slug, s] of Object.entries(sheet || {})) {
        const set = listedBefore.get(slug) || listedBefore.set(slug, new Set()).get(slug);
        for (const code of s.codes) set.add(code);
    }

    const groups = {}; // slug -> public products
    const companies = {}; // companyCode -> { name, total, active, withStock, listed, samples }
    const privateItems = {};

    for (const row of productsRows) {
        const code = String(row[col.code] ?? '').trim();
        const name = String(row[col.name] ?? '').trim();
        const company = String(row[col.companyCode] ?? '').trim();
        if (!code || !name || String(row[col.locked]).trim() === '1') continue;

        const mrp = num(row[col.mrp]);
        const product = {
            code,
            name,
            pack: normalisePack(row[col.pack]),
            mrp: mrp > 0 ? mrp : null,
            composition: String(row[col.composition] ?? '').trim(),
        };

        const rate = num(row[col.netRate]);
        const qty = stock.has(code) ? stock.get(code) : 0;
        const active = qty > 0 || rate > 0 || mrp > 0;

        const c = (companies[company] ||= { name: String(row[col.companyName] ?? '').trim(), total: 0, active: 0, withStock: 0, listed: 0, samples: [] });
        c.total += 1;
        if (active) c.active += 1;
        if (qty > 0) c.withStock += 1;
        if (active && c.samples.length < 5) c.samples.push(name);

        // Not allowed or waiting for a decision: counted for the log, never published (not even privately).
        // productBrand: a product the owner's sheet files under another brand than its division's goes there.
        const slug = excluded.has(company) ? undefined : config.productBrand?.[code] || brandOf.get(company);
        if (!slug) continue;
        if (qty > 0 || rate > 0) privateItems[code] = [qty, rate > 0 ? rate : null];
        if (active || listedBefore.get(slug)?.has(code)) {
            (groups[slug] ||= []).push(product);
            c.listed += 1;
        }
    }

    const byName = (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code);
    const files = {}; // relative path -> object (changed files only)
    const manifest = { brands: {} };
    const changed = [];

    for (const [slug, b] of Object.entries(config.brands)) {
        if (!b.companies.length) {
            // Legacy brand (no CRM company mapped): keep its existing file untouched.
            if (prevBrands[slug]) manifest.brands[slug] = prevBrands[slug];
            continue;
        }
        // Sheet rows with no CRM code: listed by name, no price (skipped when the CRM already lists that name here).
        const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
        const crmNames = new Set((groups[slug] || []).map((p) => norm(p.name)));
        const sheetOnly = (sheet?.[slug]?.items || [])
            .filter(([name]) => !crmNames.has(norm(name)))
            .map(([name, pack]) => ({ code: '', name, pack, mrp: null, composition: '' }));
        const products = [...(groups[slug] || []), ...sheetOnly].sort(byName);
        const content = { slug, name: b.name, sheetName: b.sheetName || b.name, aliases: b.aliases || [], products };
        const hash = sha1(content);
        const prev = prevBrands[slug];
        const updatedAt = prev && prev.hash === hash ? prev.updatedAt : now;
        manifest.brands[slug] = { name: b.name, count: products.length, hash, updatedAt, codes: products.map((p) => p.code).filter(Boolean).sort() };
        if (!prev || prev.hash !== hash) {
            changed.push(slug);
            files[`${slug}.json`] = { ...content, updatedAt };
        }
    }

    // Companies that used to be searchable without a brand page are no longer published.
    if (previous?.unassigned) files['_unassigned.json'] = null;

    const review = reviewCompanies(config, companies);
    const log = importLog(config, review);
    manifest.logHash = sha1(log);
    if (manifest.logHash !== previous?.logHash) files['_import-log.md'] = log;

    const removed = Object.keys(prevBrands).filter((slug) => !config.brands[slug]);
    const manifestChanged = sha1(manifest) !== sha1(previous || {});
    if (manifestChanged) files['_manifest.json'] = manifest;

    const privateData = { syncedAt, items: privateItems };
    return {
        files,
        manifest,
        changed,
        removed,
        review,
        privateData,
        privateHash: sha1(privateItems),
        stats: {
            products: productsRows.length,
            listed: Object.values(groups).reduce((s, g) => s + g.length, 0),
            pendingProducts: review.pending.reduce((n, c) => n + c.active, 0),
            blockedProducts: review.blocked.reduce((n, c) => n + c.active, 0),
            withStock: Object.values(privateItems).filter(([q]) => q > 0).length,
            withRate: Object.values(privateItems).filter(([, r]) => r).length,
        },
    };
}

/** Sorts every CRM company into allowed / blocked / pending (see the top of this file). */
export function reviewCompanies(config, companies) {
    const excluded = new Set(config.excludeCompanies || []);
    const brandOf = new Map();
    for (const [slug, b] of Object.entries(config.brands)) for (const code of b.companies) brandOf.set(code, { slug, name: b.name });
    const words = (s) => String(s).toUpperCase().split(/[^A-Z0-9]+/).filter((w) => w.length >= 4);
    // First word of each brand and of its divisions' CRM names -> brand (to suggest a home for new divisions).
    const hint = new Map();
    for (const [slug, b] of Object.entries(config.brands)) {
        for (const w of [words(b.name)[0], words(b.sheetName || '')[0]]) if (w && !hint.has(w)) hint.set(w, b.name);
        for (const code of b.companies) {
            const w = words(companies[code]?.name || '')[0];
            if (w && !hint.has(w)) hint.set(w, b.name);
        }
    }
    const allowed = [], blocked = [], pending = [];
    for (const [code, c] of Object.entries(companies)) {
        const entry = { code, name: c.name, total: c.total, active: c.active, withStock: c.withStock };
        if (brandOf.has(code)) allowed.push({ ...entry, brand: brandOf.get(code).name, slug: brandOf.get(code).slug, listed: c.listed });
        else if (excluded.has(code)) blocked.push(entry);
        else pending.push({ ...entry, samples: c.samples, suggest: hint.get(words(c.name)[0]) || null });
    }
    const byCount = (a, b) => b.active - a.active || b.total - a.total || a.code.localeCompare(b.code);
    allowed.sort((a, b) => a.brand.localeCompare(b.brand) || byCount(a, b));
    return { allowed, blocked: blocked.sort(byCount), pending: pending.sort(byCount) };
}

/** Human-readable log, committed with the data. No clock time in it: it changes only when the sorting does. */
export function importLog(config, review) {
    const esc = (s) => String(s || '(no name)').replace(/\|/g, '/');
    const sum = (list, k) => list.reduce((n, c) => n + c[k], 0);
    const lines = [
        '# CRM import log',
        '',
        'Written by the CRM importer on every run (scripts/crm/core.mjs). Rules are in crm.config.json:',
        'a company is **allowed** when it is listed under a brand, **not allowed** when it is in `excludeCompanies`,',
        'and **waiting for a decision** otherwise. Only allowed companies appear on the website.',
        '',
        `- Allowed: ${review.allowed.length} CRM companies/divisions, ${sum(review.allowed, 'listed')} products on brand pages`,
        `- Not allowed: ${review.blocked.length} companies, ${sum(review.blocked, 'active')} active products hidden`,
        `- Waiting for a decision (hidden): ${review.pending.length} companies, ${sum(review.pending, 'active')} active products hidden`,
        '',
        '"Active" = has stock, an MRP or a trade rate in the CRM.',
        '',
        '## Waiting for a decision (not shown on the website)',
        '',
        'Add the code to a brand\'s `companies` in crm.config.json to show it, or to `excludeCompanies` to hide it for good.',
        '',
        '| CRM code | CRM name | Products | Active | Looks like | Examples |',
        '|---|---|---|---|---|---|',
        ...review.pending.map((c) => `| ${c.code} | ${esc(c.name)} | ${c.total} | ${c.active} | ${c.suggest ? esc(c.suggest) : '-'} | ${esc(c.samples.join('; ')) || '-'} |`),
        '',
        '## Not allowed (in excludeCompanies)',
        '',
        '| CRM code | CRM name | Products | Active |',
        '|---|---|---|---|',
        ...review.blocked.map((c) => `| ${c.code} | ${esc(c.name)} | ${c.total} | ${c.active} |`),
        '',
        '## Allowed (shown on the website)',
        '',
        '| Brand page | CRM code | CRM division | Products in CRM | Listed on the page |',
        '|---|---|---|---|---|',
        ...review.allowed.map((c) => `| ${esc(c.brand)} | ${c.code} | ${esc(c.name)} | ${c.total} | ${c.listed} |`),
        '',
    ];
    const missing = Object.entries(config.brands).flatMap(([, b]) => b.companies.filter((code) => !review.allowed.some((c) => c.code === code)).map((code) => `| ${esc(b.name)} | ${code} |`));
    if (missing.length) lines.push('## Allowed codes not in this CRM export', '', '| Brand page | CRM code |', '|---|---|', ...missing, '');
    return lines.join('\n');
}
