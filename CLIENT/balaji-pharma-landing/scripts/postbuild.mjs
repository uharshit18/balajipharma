// Runs last in the build: writes sitemap.xml and robots.txt into dist/ (404.html comes from prerender.mjs).
// All URLs use siteUrl from site.config.json (the www host).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, indexablePages, absoluteUrl } from './site-routes.mjs';

const dist = path.join(ROOT, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) {
    console.error('postbuild: dist/index.html not found - run vite build first');
    process.exit(1);
}

// sitemap.xml
const pages = indexablePages();
const urls = pages
    .map(({ path: p, lastmod }) => `  <url>\n    <loc>${absoluteUrl(p)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`)
    .join('\n');
fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);

// robots.txt
fs.writeFileSync(
    path.join(dist, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /account\nDisallow: /admin/\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`,
);


console.log(`postbuild: sitemap.xml (${pages.length} URLs), robots.txt written`);
