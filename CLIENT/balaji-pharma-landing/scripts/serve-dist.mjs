// Serves the built site (dist/) the way Vercel does, for the UI tests and Lighthouse CI:
// clean URLs (/about -> about.html), the vercel.json rewrites, and dist/404.html with status 404.
// API routes answer 401 (signed-out visitor). Usage: node scripts/serve-dist.mjs [port] [--accounts]
// --accounts (UI tests): the real api/ functions for login and stock, on a throwaway local database with made-up stock.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import { randomBytes } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const port = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) || process.env.PORT || 4173);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
// "/medical-distributor/:segment" -> /^\/medical-distributor\/[^/]+$/
const toRegex = (source) => new RegExp(`^${source.replace(/:[a-z]+\*?/gi, (m) => (m.endsWith('*') ? '.*' : '[^/]+'))}$`);
const rewrites = (cfg.rewrites || []).map((r) => ({ re: toRegex(r.source), dest: r.destination }));
const types = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4',
};
const isFile = (p) => p.startsWith(dist) && fs.existsSync(p) && fs.statSync(p).isFile();
const find = (urlPath) => {
    if (urlPath === '/') return path.join(dist, 'index.html');
    const direct = path.join(dist, decodeURIComponent(urlPath));
    if (isFile(direct)) return direct;
    if (isFile(`${direct}.html`)) return `${direct}.html`;
    const rw = rewrites.find((r) => r.re.test(urlPath));
    return rw ? path.join(dist, rw.dest) : null;
};

const accounts = process.argv.includes('--accounts');
if (accounts) {
    // A new temporary folder for each run, instead of the live databases and mailbox this shell may have set.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'balaji-ui-tests-'));
    process.env.TURSO_DATABASE_URL = pathToFileURL(path.join(tmp, 'accounts.db')).href;
    process.env.STOCK_DB_URL = pathToFileURL(path.join(tmp, 'stock.db')).href;
    process.env.STOCK_DB_TOKEN = 'unused';
    process.env.BETTER_AUTH_SECRET = randomBytes(32).toString('hex');
    process.env.BETTER_AUTH_URL = `http://127.0.0.1:${port}`;
    for (const key of ['TURSO_AUTH_TOKEN', 'GMAIL_USER', 'GMAIL_APP_PASSWORD']) delete process.env[key];
    await import('./auth-migrate.mjs');
    const { brands } = JSON.parse(fs.readFileSync(path.join(root, 'data', 'brands', '_manifest.json'), 'utf8'));
    const codes = Object.values(brands).flatMap((b) => b.codes || []);
    const items = Object.fromEntries(codes.map((code, i) => [code, [i % 50, 10 + (i % 90)]]));
    const stock = createClient({ url: process.env.STOCK_DB_URL });
    await stock.execute('CREATE TABLE stock_feed (id INTEGER PRIMARY KEY, body TEXT)');
    await stock.execute({ sql: 'INSERT INTO stock_feed VALUES (1, ?)', args: [JSON.stringify({ syncedAt: new Date().toISOString(), items })] });
}
/** Runs an api/ function with the few helpers Vercel adds to the request and response. */
async function callApi(url, req, res) {
    const name = url.pathname.startsWith('/api/auth/') ? 'auth/[...all]' : url.pathname.slice('/api/'.length);
    const file = path.join(root, 'api', `${name}.js`);
    if (!/^(auth\/\[\.\.\.all\]|me|stock|retailers)$/.test(name)) return false;
    req.query = Object.fromEntries(url.searchParams);
    res.status = (code) => Object.assign(res, { statusCode: code });
    res.send = (body) => res.end(body);
    res.json = (body) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };
    await (await import(pathToFileURL(file).href)).default(req, res);
    return true;
}

http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, file) => {
        const type = types[path.extname(file)] || 'application/octet-stream';
        const body = fs.readFileSync(file);
        const gzip = /gzip/.test(req.headers['accept-encoding'] || '') && /text|json|javascript|xml|svg|manifest/.test(type);
        res.writeHead(status, { 'Content-Type': type, ...(gzip ? { 'Content-Encoding': 'gzip' } : {}) });
        res.end(gzip ? zlib.gzipSync(body) : body);
    };
    if (url.pathname.startsWith('/api/')) {
        if (accounts && (await callApi(url, req, res))) return;
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end('{"error":"login required"}');
    }
    const file = find(url.pathname);
    if (file) return send(200, file);
    return send(404, path.join(dist, '404.html'));
}).listen(port, '127.0.0.1', () => console.log(`serving dist on http://127.0.0.1:${port}`));
