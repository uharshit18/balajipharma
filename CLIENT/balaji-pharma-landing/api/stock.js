import fs from 'node:fs';
import path from 'node:path';
import { google } from 'googleapis';
import { getAuth } from './_utils.js';

// Trade rate + stock per CRM product code: { syncedAt, items: { [code]: [stock, rate] } }.
// The office sync agent (scripts/crm/sync.mjs) uploads it to a PRIVATE Google Cloud Storage bucket;
// it is never committed to the repo. Chunk 6 will restrict this endpoint to approved, logged-in retailers.
const BUCKET = process.env.STOCK_BUCKET || 'balaji-pharma-stock-data';
const OBJECT = process.env.STOCK_OBJECT || 'prices.json';
const TTL_MS = 60 * 1000;
let cache = { at: 0, body: null };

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
    try {
        if (!cache.body || Date.now() - cache.at > TTL_MS) {
            const body = await loadFeed();
            if (!body) return res.status(503).json({ error: 'Stock feed not configured' });
            cache = { at: Date.now(), body };
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        return res.status(200).send(cache.body);
    } catch (err) {
        console.error('[api/stock] feed error', err?.message || err);
        return res.status(502).json({ error: 'Stock feed unavailable' });
    }
}
