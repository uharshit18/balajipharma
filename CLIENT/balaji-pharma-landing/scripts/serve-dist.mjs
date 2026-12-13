// Serves the built site (dist/) the way Vercel does, for the UI tests and Lighthouse CI:
// clean URLs (/about -> about.html), the vercel.json rewrites, and dist/404.html with status 404.
// API routes answer 401 (signed-out visitor). Usage: node scripts/serve-dist.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4173);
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

http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, file) => {
        const type = types[path.extname(file)] || 'application/octet-stream';
        const body = fs.readFileSync(file);
        const gzip = /gzip/.test(req.headers['accept-encoding'] || '') && /text|json|javascript|xml|svg|manifest/.test(type);
        res.writeHead(status, { 'Content-Type': type, ...(gzip ? { 'Content-Encoding': 'gzip' } : {}) });
        res.end(gzip ? zlib.gzipSync(body) : body);
    };
    if (url.pathname.startsWith('/api/')) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end('{"error":"login required"}');
    }
    const file = find(url.pathname);
    if (file) return send(200, file);
    return send(404, path.join(dist, '404.html'));
}).listen(port, '127.0.0.1', () => console.log(`serving dist on http://127.0.0.1:${port}`));
