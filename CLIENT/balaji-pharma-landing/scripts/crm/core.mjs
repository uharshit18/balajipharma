// CRM import core: plain Node, no npm packages (also runs on the office sync machine).
// Reads the CRM product + stock exports, splits them into
//   public  - one file per brand (name, pack, MRP, composition)  -> committed, built into the site
//   private - trade rate (PTR) + stock per product code           -> private storage, served by /api/stock
// Which products are listed: a brand page keeps every product it already lists and adds any product
// that is active (stock, MRP or trade rate). Companies without a brand page contribute active products only.
import crypto from 'node:crypto';
import { normalisePack } from './packing.mjs';

const num = (v) => {
    const n = Number(String(v ?? '').replace(/,/g, '').trim());
    return Number.isFinite(n) ? n : 0;
};
const sha1 = (value) => crypto.createHash('sha1').update(JSON.stringify(value)).digest('hex');

export const parseExport = (text) => JSON.parse(String(text).replace(/^﻿/, ''));

/** How data/brands files are written (same bytes from the local import and the office agent). */
export const serialise = (obj) => `${JSON.stringify(obj, null, 1)}\n`;

/**
 * @param config        crm.config.json
 * @param productsRows  parsed products export
 * @param stockRows     parsed stock export
 * @param previous      previous manifest ({ brands: { slug: { hash, updatedAt, ... } } }) or null
 * @param now           ISO time stamped on brands whose public data changed
 * @param syncedAt      ISO time of the CRM export (stock file time), stored with private data
 */
export function buildCatalog({ config, productsRows, stockRows, previous, now, syncedAt }) {
    const col = config.columns;
    const excluded = new Set(config.excludeCompanies || []);
    const brandOf = new Map();
    for (const [slug, b] of Object.entries(config.brands)) for (const code of b.companies) brandOf.set(code, slug);

    const stock = new Map(stockRows.map((r) => [String(r[col.stockCode]).trim(), num(r[col.stockQty])]));

    const prevBrands = previous?.brands || {};
    const listedBefore = new Map(Object.entries(prevBrands).map(([slug, b]) => [slug, new Set(b.codes || [])]));

    const groups = {}; // slug -> public products
    const unassigned = {}; // companyCode -> { name, products }
    const privateItems = {};

    for (const row of productsRows) {
        const code = String(row[col.code] ?? '').trim();
        const name = String(row[col.name] ?? '').trim();
        const company = String(row[col.companyCode] ?? '').trim();
        if (!code || !name || excluded.has(company) || String(row[col.locked]).trim() === '1') continue;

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
        if (qty > 0 || rate > 0) privateItems[code] = [qty, rate > 0 ? rate : null];

        const slug = brandOf.get(company);
        if (slug) {
            if (active || listedBefore.get(slug)?.has(code)) (groups[slug] ||= []).push(product);
        } else if (active) {
            const u = (unassigned[company] ||= { name: String(row[col.companyName] ?? '').trim() || company, products: [] });
            u.products.push(product);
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
        const products = (groups[slug] || []).sort(byName);
        const content = { slug, name: b.name, sheetName: b.sheetName || b.name, aliases: b.aliases || [], products };
        const hash = sha1(content);
        const prev = prevBrands[slug];
        const updatedAt = prev && prev.hash === hash ? prev.updatedAt : now;
        manifest.brands[slug] = { name: b.name, count: products.length, hash, updatedAt, codes: products.map((p) => p.code).sort() };
        if (!prev || prev.hash !== hash) {
            changed.push(slug);
            files[`${slug}.json`] = { ...content, updatedAt };
        }
    }

    // Products of CRM companies without a brand page: searchable, no page.
    const unassignedList = Object.entries(unassigned)
        .map(([companyCode, u]) => ({ companyCode, name: u.name, count: u.products.length }))
        .sort((a, b) => b.count - a.count);
    const unassignedContent = {
        products: Object.values(unassigned).flatMap((u) => u.products.map((p) => ({ ...p, company: u.name }))).sort(byName),
    };
    const unassignedHash = sha1(unassignedContent);
    const prevUnassigned = previous?.unassigned;
    manifest.unassigned = {
        count: unassignedContent.products.length,
        hash: unassignedHash,
        updatedAt: prevUnassigned && prevUnassigned.hash === unassignedHash ? prevUnassigned.updatedAt : now,
    };
    if (!prevUnassigned || prevUnassigned.hash !== unassignedHash) {
        files['_unassigned.json'] = { ...unassignedContent, updatedAt: manifest.unassigned.updatedAt };
    }

    const removed = Object.keys(prevBrands).filter((slug) => !config.brands[slug]);
    const manifestChanged = sha1(manifest) !== sha1(previous || {});
    if (manifestChanged) files['_manifest.json'] = manifest;

    const privateData = { syncedAt, items: privateItems };
    return {
        files,
        manifest,
        changed,
        removed,
        unassigned: unassignedList,
        privateData,
        privateHash: sha1(privateItems),
        stats: {
            products: productsRows.length,
            listed: Object.values(groups).reduce((s, g) => s + g.length, 0),
            unassignedProducts: unassignedContent.products.length,
            withStock: Object.values(privateItems).filter(([q]) => q > 0).length,
            withRate: Object.values(privateItems).filter(([, r]) => r).length,
        },
    };
}
