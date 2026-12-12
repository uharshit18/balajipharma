// Single list of every public page. Used by postbuild (sitemap) and, from Chunk 3, by the pre-renderer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

export const STATIC_PAGES = [
    '/',
    '/about',
    '/contact',
    '/compliance',
    '/wholesale-medicines-rajasthan',
    '/privacy-policy',
    '/terms-of-service',
    '/returns-policy',
];

export const CITY_PAGES = ['bhilwara', 'jaipur', 'chittorgarh', 'ajmer', 'udaipur', 'jodhpur', 'kota', 'kishangarh', 'beawar', 'bundi']
    .map((city) => `/pharma-distributor-${city}`);

export const SEGMENT_PAGES = ['pharmaceutical-wholesale-retailers', 'hospital-pharmaceutical-supply']
    .map((segment) => `/medical-distributor/${segment}`);

/** Same slug rule as the sitemap has always used (leading/trailing hyphens stripped). */
export const brandSlug = (name) =>
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}-price-list`;

export function loadBrandPages() {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'master-data.json'), 'utf8'));
    const lastmod = data.lastUpdated ? new Date(data.lastUpdated).toISOString().slice(0, 10) : undefined;
    return data.brands.map((b) => ({
        path: `/wholesale-medicines/pharmaceutical-brands/${brandSlug(b.companyName)}`,
        lastmod,
    }));
}

/**
 * The 12 brands whose sheet name ends in punctuation also answer at a double-hyphen slug
 * ("...-ltd--price-list"), which the app links to. They get a static page too; its canonical
 * points at the sitemap version.
 */
export function brandAliasPages() {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'master-data.json'), 'utf8'));
    return data.brands
        .map((b) => ({ alias: `${b.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-price-list`, clean: brandSlug(b.companyName) }))
        .filter(({ alias, clean }) => alias !== clean)
        .map(({ alias }) => `/wholesale-medicines/pharmaceutical-brands/${alias}`);
}

/** Every indexable page as { path, lastmod? }. */
export function indexablePages() {
    return [
        ...[...STATIC_PAGES, ...CITY_PAGES, ...SEGMENT_PAGES].map((p) => ({ path: p })),
        ...loadBrandPages(),
    ];
}

export const absoluteUrl = (p) => `${SITE.siteUrl}${p}`;
