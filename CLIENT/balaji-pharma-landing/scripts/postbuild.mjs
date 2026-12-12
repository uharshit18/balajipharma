// Runs after `vite build`: writes sitemap.xml, robots.txt and 404.html into dist/.
// All URLs use siteUrl from site.config.json (the www host).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, indexablePages, absoluteUrl } from './site-routes.mjs';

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
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`,
);

// 404.html: the app shell marked noindex; Vercel serves it with status 404 for unknown URLs
// and the app renders its Not Found page.
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const notFound = shell
    .replace(/<title>[^<]*<\/title>/, `<title>Page not found | ${SITE.name}</title>`)
    .replace('</head>', '  <meta name="robots" content="noindex" />\n</head>');
fs.writeFileSync(path.join(dist, '404.html'), notFound);

console.log(`postbuild: sitemap.xml (${pages.length} URLs), robots.txt, 404.html written`);
