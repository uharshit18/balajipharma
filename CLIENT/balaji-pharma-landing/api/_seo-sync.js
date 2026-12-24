import fs from 'node:fs';
import { db } from './_auth.js';
import { getAuth } from './_utils.js';

// Daily SEO log for /admin/seo. Reads Google Search Console with the service account in GOOGLE_CLIENT_EMAIL +
// GOOGLE_PRIVATE_KEY (it must be added as a user of the property) and stores the figures in the accounts database.
// Called once a day by the cron job in vercel.json, and by the page itself when today's figures are missing.
// Needs no login: it returns no figures, collects at most once a day, and tries at most every 10 minutes.
const { siteUrl } = JSON.parse(fs.readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
const PROPERTY = `${siteUrl}/`;
const PROPERTY_API = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}`;
const INSPECT_API = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
const RETRY_MS = 10 * 60 * 1000;
const INSPECT_BUDGET_MS = 100 * 1000; // pages not reached in this time come first in the next run
const INSPECT_AT_ONCE = 20; // Google takes about 7 s per page and allows 600 a minute
const HISTORY_DAYS = 480; // Google keeps 16 months

const addDays = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const round1 = (n) => Math.round(n * 10) / 10;

async function google(token, url, body) {
    const res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error?.message || `Google answered ${res.status}`), { status: res.status });
    return data;
}

const search = async (token, body) => (await google(token, `${PROPERTY_API}/searchAnalytics/query`, body)).rows || [];

/** Clicks, impressions and position per day: 16 months the first time, then the days since the last run. */
async function saveDays(token, today) {
    const last = await db.selectFrom('seo_daily').select('date').orderBy('date', 'desc').limit(1).executeTakeFirst();
    const startDate = last ? addDays(last.date, -5) : addDays(today, -HISTORY_DAYS);
    const rows = await search(token, { startDate, endDate: today, dimensions: ['date'], rowLimit: 1000 });
    if (rows.length)
        await db
            .insertInto('seo_daily')
            .values(rows.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })))
            .onConflict((oc) => oc.column('date').doUpdateSet((eb) => ({
                clicks: eb.ref('excluded.clicks'), impressions: eb.ref('excluded.impressions'), position: eb.ref('excluded.position'),
            })))
            .execute();
    return rows.at(-1)?.keys[0] || last?.date || null;
}

/** Top 50 searches of the last 28 days with the position they had in the 28 days before: [query, clicks, impressions, position, before]. */
async function topSearches(token, end) {
    const window = (endDate) => search(token, { startDate: addDays(endDate, -27), endDate, dimensions: ['query'], rowLimit: 5000 });
    const [now, before] = await Promise.all([window(end), window(addDays(end, -28))]);
    const old = new Map(before.map((r) => [r.keys[0], round1(r.position)]));
    return now
        .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
        .slice(0, 50)
        .map((r) => [r.keys[0], r.clicks, r.impressions, round1(r.position), old.get(r.keys[0]) ?? null]);
}

/** Asks Google about each page in the sitemap, the longest unchecked first. Returns pages that went in or out of Google. */
async function inspectPages(token) {
    const xml = await (await fetch(`${siteUrl}/sitemap.xml`, { signal: AbortSignal.timeout(15_000) })).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(siteUrl.length));
    if (!paths.length) throw new Error('The sitemap could not be read');
    await db.deleteFrom('seo_pages').where('path', 'not in', paths).execute();
    const known = new Map((await db.selectFrom('seo_pages').selectAll().execute()).map((r) => [r.path, r]));
    const queue = [...paths].sort((a, b) => (known.get(a)?.checkedAt || '').localeCompare(known.get(b)?.checkedAt || ''));
    const stopAt = Date.now() + INSPECT_BUDGET_MS;
    const added = [];
    const dropped = [];
    let done = 0;
    let error = '';
    const worker = async () => {
        while (queue.length && Date.now() < stopAt) {
            const path = queue.shift();
            try {
                const { inspectionResult } = await google(token, INSPECT_API, { inspectionUrl: siteUrl + path, siteUrl: PROPERTY });
                const s = inspectionResult.indexStatusResult;
                const row = { state: s.coverageState || '', indexed: s.verdict === 'PASS' ? 1 : 0, crawledAt: s.lastCrawlTime || null, checkedAt: new Date().toISOString() };
                await db.insertInto('seo_pages').values({ path, ...row }).onConflict((oc) => oc.column('path').doUpdateSet(row)).execute();
                const was = known.get(path);
                if (was && was.indexed !== row.indexed) (row.indexed ? added : dropped).push(path);
                done += 1;
            } catch (err) {
                error = err.message;
                if (err.status === 401 || err.status === 403 || err.status === 429) queue.length = 0; // no access or over the limit: stop
            }
        }
    };
    await Promise.all(Array.from({ length: INSPECT_AT_ONCE }, worker));
    return { added, dropped, total: paths.length, error: done ? '' : error };
}

/** '/wholesale-medicines/pharmaceutical-brands/abbott-price-list' -> 'abbott' */
const shortName = (path) => path.split('/').pop().replace(/-price-list$/, '').replace(/-/g, ' ') || 'homepage';
const list = (paths) => `${paths.slice(0, 5).map(shortName).join(', ')}${paths.length > 5 ? ` and ${paths.length - 5} more` : ''}`;
const pages = (n) => `${n} page${n === 1 ? '' : 's'}`;

async function collect(today) {
    const token = await getAuth(['https://www.googleapis.com/auth/webmasters.readonly']).getAccessToken();
    const upTo = await saveDays(token, today);
    const [searches, sitemap, inspected] = await Promise.all([
        upTo ? topSearches(token, upTo) : [],
        google(token, `${PROPERTY_API}/sitemaps/${encodeURIComponent(`${siteUrl}/sitemap.xml`)}`).catch(() => null), // 404 when never submitted
        inspectPages(token).catch((err) => ({ added: [], dropped: [], total: 0, error: err.message })),
    ]);
    const { n, checked } = await db.selectFrom('seo_pages').select((eb) => [eb.fn.sum('indexed').as('n'), eb.fn.countAll().as('checked')]).executeTakeFirst();
    // No count until every page was checked once: a part count would later look like progress.
    const unchecked = Math.max(0, inspected.total - Number(checked));
    const indexed = inspected.total && !unchecked ? Number(n) : null;
    const before = await db.selectFrom('seo_snapshot').selectAll().where('date', '<', today).orderBy('date', 'desc').limit(1).executeTakeFirst();
    const lastRead = sitemap?.lastDownloaded || null;

    const events = [];
    if (inspected.added.length) events.push(`${pages(inspected.added.length)} now in Google: ${list(inspected.added)}`);
    if (inspected.dropped.length) events.push(`${pages(inspected.dropped.length)} no longer in Google: ${list(inspected.dropped)}`);
    if (before && lastRead && lastRead !== JSON.parse(before.body).sitemap?.lastRead) events.push('Google read the sitemap');
    if (events.length) await db.insertInto('seo_log').values(events.map((text) => ({ date: today, text }))).execute();

    const body = JSON.stringify({
        at: new Date().toISOString(),
        searches,
        sitemap: sitemap && { lastRead, errors: Number(sitemap.errors || 0) },
        inspectError: inspected.error,
        unchecked,
    });
    const row = { indexed, total: inspected.total, body };
    await db.insertInto('seo_snapshot').values({ date: today, ...row }).onConflict((oc) => oc.column('date').doUpdateSet(row)).execute();
    return inspected.error;
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    try {
        const today = todayIST();
        const snapshot = await db.selectFrom('seo_snapshot').select('body').where('date', '=', today).executeTakeFirst();
        const saved = snapshot && JSON.parse(snapshot.body);
        if (saved && !saved.inspectError && saved.unchecked === 0) return res.status(200).json({ ok: true });

        // One run at a time: only the request that moves attemptAt forward goes on.
        const attemptAt = new Date().toISOString();
        const turn = await db
            .insertInto('seo_state')
            .values({ id: 1, attemptAt, error: '' })
            .onConflict((oc) => oc.column('id').doUpdateSet({ attemptAt }).where('seo_state.attemptAt', '<', new Date(Date.now() - RETRY_MS).toISOString()))
            .returning('id')
            .executeTakeFirst();
        if (!turn) return res.status(200).json({ ok: false, wait: true });

        let error;
        try {
            error = await collect(today);
        } catch (err) {
            console.error('[api/seo sync]', err?.message || err);
            error = String(err?.message || err).slice(0, 500);
        }
        await db.updateTable('seo_state').set({ error }).where('id', '=', 1).execute();
        return res.status(200).json({ ok: !error });
    } catch (err) {
        console.error('[api/seo sync]', err?.message || err);
        return res.status(500).json({ error: 'Request failed' });
    }
}
