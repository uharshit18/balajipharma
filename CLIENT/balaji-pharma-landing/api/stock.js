import fs from 'node:fs';
import path from 'node:path';
import { google } from 'googleapis';
import { getAuth } from './_utils.js';
import { currentUser, canSeeTrade } from './_auth.js';

// Trade rate + stock per CRM product code: { syncedAt, items: { [code]: [stock, rate] } }.
// The office sync agent (scripts/crm/sync.mjs) uploads it to a PRIVATE Google Cloud Storage bucket;
// it is never committed to the repo. Only approved, signed-in retailers (and admins) may read it.
const BUCKET = process.env.STOCK_BUCKET || 'balaji-pharma-stock-data';
const OBJECT = process.env.STOCK_OBJECT || 'prices.json';
const TTL_MS = 60 * 1000;
let cache = { at: 0, body: null, parsed: null };

// ?brand=<slug>: only that brand's products (codes from the committed manifest, bundled via vercel.json).
let brandCodes = null;
const codesFor = (slug) => {
    if (!brandCodes) {
        const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'brands', '_manifest.json'), 'utf8'));
        brandCodes = new Map(Object.entries(manifest.brands).map(([s, b]) => [s, b.codes || []]));
    }
    return brandCodes.get(slug);
};

async function loadFeed() {
    if (process.env.GOOGLE_PRIVATE_KEY && process.env.GOOGLE_CLIENT_EMAIL) {
        const storage = google.storage({
            version: 'v1',
            auth: getAuth(['https://www.googleapis.com/auth/devstorage.read_only']),
        });
        const res = await storage.objects.get({ bucket: BUCKET, object: OBJECT, alt: 'media' }, { responseType: 'text' });
        return typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
    }
    // Local development: the file written by `npm run crm:import`.
    const local = path.join(process.cwd(), 'data', 'private', 'prices.json');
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
        if (!cache.body || Date.now() - cache.at > TTL_MS) {
            const body = await loadFeed();
            if (!body) return res.status(503).json({ error: 'Stock feed not configured' });
            cache = { at: Date.now(), body, parsed: null };
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        const brand = typeof req.query?.brand === 'string' ? req.query.brand : '';
        if (!brand) return res.status(200).send(cache.body);
        const codes = codesFor(brand);
        if (!codes) return res.status(404).json({ error: 'Unknown brand' });
        cache.parsed ||= JSON.parse(cache.body);
        const items = {};
        for (const code of codes) if (cache.parsed.items[code]) items[code] = cache.parsed.items[code];
        return res.status(200).send(JSON.stringify({ syncedAt: cache.parsed.syncedAt, items }));
    } catch (err) {
        console.error('[api/stock] feed error', err?.message || err);
        return res.status(502).json({ error: 'Stock feed unavailable' });
    }
}
