// Office sync agent. Run every 15 minutes (Windows Task Scheduler) on a machine that can read the
// CRM export folder. Plain Node 18+, no npm packages. Setup: scripts/crm/README.md.
//
// Each run:
//  1. reads crm.config.json and the brand manifest from GitHub (GitHub is the agent's only state)
//  2. reads ONLY the products + stock exports from the CRM folder (never party/outstanding files)
//  3. private feed (trade rate + stock): writes it to the private Turso stock database when it changed
//  4. public brand files: commits the changed ones to GitHub in ONE commit -> Vercel redeploys
//
// Environment:
//   GITHUB_TOKEN     fine-grained token, this repo only, "Contents: Read and write"   (required)
//   STOCK_DB_URL     Turso stock database URL (libsql://balaji-stock-....turso.io)    (required)
//   STOCK_DB_TOKEN   Turso token for that database, full access                     (required)
//   GITHUB_REPO      default uharshit18/balajipharma
//   GITHUB_BRANCH    default main
//   APP_DIR          app folder inside the repo, default CLIENT/balaji-pharma-landing
//   CRM_DIR          export folder, default source.dir from crm.config.json
//   DRY_RUN=1        report what would change, write nothing
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildCatalog, parseExport, serialise } from './core.mjs';

const env = process.env;
const REPO = env.GITHUB_REPO || 'uharshit18/balajipharma';
const BRANCH = env.GITHUB_BRANCH || 'main';
const APP_DIR = (env.APP_DIR || 'CLIENT/balaji-pharma-landing').replace(/\/+$/, '');
const DRY = env.DRY_RUN === '1';

const log = (msg) => console.log(`[${new Date().toISOString()}] ${msg}`);

// ---- GitHub ---------------------------------------------------------------------------------
async function github(method, url, body) {
    if (!env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
    const res = await fetch(`https://api.github.com/repos/${REPO}${url}`, {
        method,
        headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'balaji-crm-sync',
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) throw new Error(`GitHub ${method} ${url} -> ${res.status} ${await res.text()}`);
    return res.json();
}

async function readRepoJson(file) {
    const meta = await github('GET', `/contents/${APP_DIR}/${file}?ref=${encodeURIComponent(BRANCH)}`);
    if (!meta) return null;
    const blob = meta.content ? meta : await github('GET', `/git/blobs/${meta.sha}`); // >1 MB files
    return JSON.parse(Buffer.from(blob.content, 'base64').toString('utf8'));
}

/** One commit with all changed/removed files, then move the branch to it. */
async function commitFiles(changes, message) {
    const ref = await github('GET', `/git/ref/heads/${encodeURIComponent(BRANCH)}`);
    const parent = await github('GET', `/git/commits/${ref.object.sha}`);
    const tree = await github('POST', '/git/trees', {
        base_tree: parent.tree.sha,
        tree: changes.map((c) => ({ path: c.path, mode: '100644', type: 'blob', ...(c.content === null ? { sha: null } : { content: c.content }) })),
    });
    const commit = await github('POST', '/git/commits', { message, tree: tree.sha, parents: [ref.object.sha] });
    await github('PATCH', `/git/refs/heads/${encodeURIComponent(BRANCH)}`, { sha: commit.sha });
    return commit.sha;
}

// ---- Private feed: Turso (libSQL over HTTP, no SDK) -------------------------------------------
// One row in its own database (not the retailer-accounts one): { hash, body, updated_at }.
async function stockDb(statements) {
    if (!env.STOCK_DB_URL || !env.STOCK_DB_TOKEN) throw new Error('STOCK_DB_URL / STOCK_DB_TOKEN are not set');
    const url = env.STOCK_DB_URL.replace(/^libsql:\/\//, 'https://').replace(/\/+$/, '');
    const res = await fetch(`${url}/v2/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.STOCK_DB_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requests: [
                ...statements.map(([sql, args = []]) => ({ type: 'execute', stmt: { sql, args: args.map((value) => ({ type: 'text', value })) } })),
                { type: 'close' },
            ],
        }),
    });
    if (!res.ok) throw new Error(`Turso -> ${res.status} ${await res.text()}`);
    const { results } = await res.json();
    const failed = results.find((r) => r.type === 'error');
    if (failed) throw new Error(`Turso -> ${failed.error?.message || 'error'}`);
    return results.slice(0, statements.length).map((r) => r.response.result.rows);
}

async function uploadPrivateIfChanged(body) {
    const hash = crypto.createHash('sha1').update(body).digest('hex');
    const [, rows] = await stockDb([
        ['CREATE TABLE IF NOT EXISTS stock_feed (id INTEGER PRIMARY KEY CHECK (id = 1), hash TEXT NOT NULL, body TEXT NOT NULL, updated_at TEXT NOT NULL)'],
        ['SELECT hash FROM stock_feed WHERE id = 1'],
    ]);
    if (rows[0]?.[0]?.value === hash) return false;
    if (DRY) return true;
    await stockDb([
        [
            'INSERT INTO stock_feed (id, hash, body, updated_at) VALUES (1, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET hash = excluded.hash, body = excluded.body, updated_at = excluded.updated_at',
            [hash, body, new Date().toISOString()],
        ],
    ]);
    return true;
}

// ---- Run ---------------------------------------------------------------------------------------
async function main() {
    const config = await readRepoJson('crm.config.json');
    if (!config) throw new Error(`crm.config.json not found in ${REPO}@${BRANCH}/${APP_DIR}`);
    const previous = await readRepoJson('data/brands/_manifest.json');
    const sheet = await readRepoJson('data/sheet-products.json');

    const dir = env.CRM_DIR || config.source.dir;
    const productsFile = path.join(dir, config.source.productsFile);
    const stockFile = path.join(dir, config.source.stockFile);
    let productsRows, stockRows;
    try {
        productsRows = parseExport(fs.readFileSync(productsFile, 'utf8'));
        stockRows = parseExport(fs.readFileSync(stockFile, 'utf8'));
    } catch (err) {
        // The CRM may be rewriting the files right now: skip this run, the next one will pick it up.
        log(`CRM export not readable yet (${err.message}); skipping this run`);
        return;
    }

    const result = buildCatalog({
        config,
        productsRows,
        stockRows,
        previous,
        sheet,
        now: new Date().toISOString(),
        syncedAt: fs.statSync(stockFile).mtime.toISOString(),
    });

    const uploaded = await uploadPrivateIfChanged(JSON.stringify(result.privateData));
    log(`private feed (${result.stats.withStock} with stock, ${result.stats.withRate} with rate): ${uploaded ? (DRY ? 'would upload' : 'uploaded') : 'unchanged'}`);

    const changes = [
        ...Object.entries(result.files).map(([name, content]) => ({ path: `${APP_DIR}/data/brands/${name}`, content: content === null ? null : serialise(content) })),
        ...result.removed.map((slug) => ({ path: `${APP_DIR}/data/brands/${slug}.json`, content: null })),
    ];
    if (!changes.length) {
        log('public catalogue unchanged; no commit');
        return;
    }
    const label = result.changed.length ? result.changed.slice(0, 5).join(', ') + (result.changed.length > 5 ? ` +${result.changed.length - 5} more` : '') : 'manifest';
    const message = `data(crm): update ${result.changed.length} brand(s): ${label}`;
    if (DRY) {
        log(`would commit ${changes.length} file(s) to ${REPO}@${BRANCH}: ${changes.map((c) => c.path.split('/').pop()).join(', ')}`);
        return;
    }
    const sha = await commitFiles(changes, message);
    log(`committed ${changes.length} file(s) as ${sha.slice(0, 7)} (${message}); Vercel will redeploy`);
}

main().catch((err) => {
    log(`FAILED: ${err.message}`);
    process.exitCode = 1;
});
