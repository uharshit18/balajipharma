import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';
import { currentUser, canSeeTrade } from './_auth.js';
import { loadBrandLists } from '../scripts/crm/companies.mjs';

// Trade rate + stock per CRM product code: { syncedAt, items: { [code]: [stock, rate] } }.
// The office sync agent (scripts/crm/sync.mjs) writes it to a PRIVATE Turso database of its own
// (STOCK_DB_URL + STOCK_DB_TOKEN, a read-only token here); it is never committed to the repo.
// Only approved, signed-in retailers (and admins) may read it.
const TTL_MS = 60 * 1000;
let cache = { at: 0, feed: null };

// ?brand=<slug>: only the products its page lists (committed brand lists and product-companies.json, bundled via vercel.json).
// Paths relative to this file: on Vercel the app sits in a subfolder of the repo, so process.cwd() is not the app folder.
const APP_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// Brands whose trade rate is kept off the website (site.config.json): stock only, no rate, for every account.
const HIDE_RATES_FOR = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'site.config.json'), 'utf8')).hideRatesFor;
// Read when the function starts, so a missing file shows at once and not only for logged-in retailers.
const BRAND_CODES = new Map(loadBrandLists(APP_DIR).lists.map((b) => [b.slug, b.products.map((p) => p.code).filter(Boolean)]));
const codesFor = (slug) => BRAND_CODES.get(slug);

function withoutHiddenRates(feed) {
    for (const slug of HIDE_RATES_FOR)
        for (const code of codesFor(slug)) if (feed.items[code]) feed.items[code] = [feed.items[code][0], null];
    return feed;
}

async function loadFeed() {
    if (process.env.STOCK_DB_URL && process.env.STOCK_DB_TOKEN) {
        const db = createClient({ url: process.env.STOCK_DB_URL, authToken: process.env.STOCK_DB_TOKEN });
        const { rows } = await db.execute('SELECT body FROM stock_feed WHERE id = 1');
        return rows[0]?.body ?? null;
    }
    // Local development: the file written by `npm run crm:import`.
    const local = path.join(APP_DIR, 'data', 'private', 'prices.json');
    return fs.existsSync(local) ? fs.readFileSync(local, 'utf8') : null;
}

export default async function handler(req, res) {
    // Per-user answer: never stored by the CDN or shared caches.
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Cookie');
    try {
        let user = await currentUser(req, res);
        if (!user) return res.status(401).json({ error: 'Login required' });
        if (!canSeeTrade(user)) user = await currentUser(req, res, true); // just approved? check the database
        if (!user) return res.status(401).json({ error: 'Login required' });
        if (!canSeeTrade(user)) return res.status(403).json({ error: 'Account awaiting approval' });
        if (!cache.feed || Date.now() - cache.at > TTL_MS) {
            const body = await loadFeed();
            if (!body) return res.status(503).json({ error: 'Stock feed not configured' });
            cache = { at: Date.now(), feed: withoutHiddenRates(JSON.parse(body)) };
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        const brand = typeof req.query?.brand === 'string' ? req.query.brand : '';
        if (!brand) return res.status(200).send(JSON.stringify(cache.feed));
        const codes = codesFor(brand);
        if (!codes) return res.status(404).json({ error: 'Unknown brand' });
        const items = {};
        for (const code of codes) if (cache.feed.items[code]) items[code] = cache.feed.items[code];
        return res.status(200).send(JSON.stringify({ syncedAt: cache.feed.syncedAt, items }));
    } catch (err) {
        console.error('[api/stock] feed error', err?.message || err);
        return res.status(502).json({ error: 'Stock feed unavailable' });
    }
}
