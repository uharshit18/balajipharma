// Office sync agent. Run every 15 minutes (Windows Task Scheduler) on a machine that can read the
// CRM export folder. Plain Node 18+, no npm packages. Setup: scripts/crm/README.md.
//
// Each run:
//  1. reads crm.config.json and the brand manifest from GitHub (GitHub is the agent's only state)
//  2. reads ONLY the products + stock exports from the CRM folder (never party/outstanding files)
//  3. private feed (trade rate + stock): uploads to the private GCS bucket when it changed
//  4. public brand files: commits the changed ones to GitHub in ONE commit -> Vercel redeploys
//
// Environment:
//   GITHUB_TOKEN     fine-grained token, this repo only, "Contents: Read and write"   (required)
//   GCS_KEY_FILE     service-account JSON key allowed to write the bucket           (required)
//   GITHUB_REPO      default uharshit18/balajipharma
//   GITHUB_BRANCH    default main
//   APP_DIR          app folder inside the repo, default CLIENT/balaji-pharma-landing
//   CRM_DIR          export folder, default source.dir from crm.config.json
//   STOCK_BUCKET     default balaji-pharma-stock-data;  STOCK_OBJECT default prices.json
//   DRY_RUN=1        report what would change, write nothing
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildCatalog, parseExport, serialise } from './core.mjs';

const env = process.env;
const REPO = env.GITHUB_REPO || 'uharshit18/balajipharma';
const BRANCH = env.GITHUB_BRANCH || 'main';
const APP_DIR = (env.APP_DIR || 'CLIENT/balaji-pharma-landing').replace(/\/+$/, '');
const BUCKET = env.STOCK_BUCKET || 'balaji-pharma-stock-data';
const OBJECT = env.STOCK_OBJECT || 'prices.json';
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

// ---- Google Cloud Storage (service-account JWT, no SDK) ---------------------------------------
async function gcsToken() {
    if (!env.GCS_KEY_FILE) throw new Error('GCS_KEY_FILE is not set');
    const key = JSON.parse(fs.readFileSync(env.GCS_KEY_FILE, 'utf8'));
    const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
        iss: key.client_email,
        scope: 'https://www.googleapis.com/auth/devstorage.read_write',
        aud: 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600,
    })}`;
    const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(key.private_key).toString('base64url');
    const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${signature}` }),
    });
    if (!res.ok) throw new Error(`GCS token -> ${res.status} ${await res.text()}`);
    return (await res.json()).access_token;
}

async function uploadPrivateIfChanged(body) {
    const md5 = crypto.createHash('md5').update(body).digest('base64');
    const token = await gcsToken();
    const auth = { Authorization: `Bearer ${token}` };
    const metaRes = await fetch(`https://storage.googleapis.com/storage/v1/b/${BUCKET}/o/${encodeURIComponent(OBJECT)}`, { headers: auth });
    if (metaRes.ok && (await metaRes.json()).md5Hash === md5) return false;
    if (DRY) return true;
    const up = await fetch(
        `https://storage.googleapis.com/upload/storage/v1/b/${BUCKET}/o?uploadType=media&name=${encodeURIComponent(OBJECT)}`,
        { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body },
    );
    if (!up.ok) throw new Error(`GCS upload -> ${up.status} ${await up.text()}`);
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
