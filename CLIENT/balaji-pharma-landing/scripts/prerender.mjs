// Runs after the client and server builds: renders every public page to static HTML in dist/.
// Each page gets its own <title>, meta description, canonical, JSON-LD, H1, copy and (brand pages) table rows.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, indexablePages, brandAliasPages, ACCOUNT_PAGES } from './site-routes.mjs';

const dist = path.join(ROOT, 'dist');
const ssr = await import(pathToFileURL(path.join(ROOT, 'dist-ssr', 'entry-server.js')).href);

// Template = the client build's index.html, minus the head tags each page now sets itself.
const template = fs
    .readFileSync(path.join(dist, 'index.html'), 'utf8')
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/, '')
    .replace(/<meta\s+property="og:image"[\s\S]*?\/>\s*/, '');

// Plain app shell for the few URL patterns that accept any value (served via vercel.json rewrites).
fs.writeFileSync(path.join(dist, 'spa.html'), fs.readFileSync(path.join(dist, 'index.html'), 'utf8'));

// Each brand page embeds only its own small data file (public/data/brands/<slug>.json, alias slugs included).
const dataDir = path.join(ROOT, 'public', 'data');
const readData = (rel) => JSON.parse(fs.readFileSync(path.join(dataDir, rel), 'utf8'));

const pageDataFor = (urlPath) => {
    const brandMatch = urlPath.match(/^\/wholesale-medicines\/pharmaceutical-brands\/([^/]+)$/);
    if (brandMatch) {
        const urlSlug = brandMatch[1];
        return { brand: { urlSlug, file: readData(`brands/${urlSlug}.json`) } };
    }
    if (urlPath === '/wholesale-medicines-rajasthan') return { catalog: { brands: readData('brands/index.json') } };
    if (urlPath === '/') return { home: readData('home.json') };
    if (urlPath === '/404') return { notFound: true };
    return {};
};

// JSON inside <script>: escape "<" so product text can never close the tag.
const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

const outFile = (urlPath) =>
    urlPath === '/' ? path.join(dist, 'index.html') : path.join(dist, `${urlPath.replace(/^\//, '')}.html`);

const pages = [...indexablePages().map((p) => p.path), ...brandAliasPages(), ...ACCOUNT_PAGES, '/404'];
let count = 0;
for (const urlPath of pages) {
    const pageData = pageDataFor(urlPath);
    const { html, head } = await ssr.render(urlPath, pageData);
    const dataScript = Object.keys(pageData).length ? `<script>window.__PAGE_DATA__=${safeJson(pageData)}</script>` : '';
    const doc = template
        .replace('</head>', `${head}\n</head>`)
        .replace('<div id="root"></div>', `<div id="root">${html}</div>${dataScript}`);
    const file = urlPath === '/404' ? path.join(dist, '404.html') : outFile(urlPath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, doc);
    count++;
}

fs.rmSync(path.join(ROOT, 'dist-ssr'), { recursive: true, force: true });
console.log(`prerender: ${count} pages written (incl. 404.html and spa.html shell)`);
