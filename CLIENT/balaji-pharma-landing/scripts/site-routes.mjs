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

/** Retailer account pages: pre-rendered (so they load as files) but noindex and not in the sitemap. */
export const ACCOUNT_PAGES = ['/login', '/register', '/welcome', '/forgot-password', '/reset-password', '/account', '/admin/retailers', '/admin/seo'];

/** Same slug rule as the sitemap has always used (leading/trailing hyphens stripped). */
export const brandSlug = (name) =>
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}-price-list`;

// Built by scripts/build-data-files.mjs from data/brands (the CRM import).
const loadCatalogBrands = () =>
    JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'brands', 'index.json'), 'utf8'));

/** Brand pages from data/brands (via the built brand index); lastmod = when that brand's data last changed. */
export function loadBrandPages() {
    return loadCatalogBrands().map((b) => ({
        path: `/wholesale-medicines/pharmaceutical-brands/${b.slug || brandSlug(b.companyName)}`,
        lastmod: b.updatedAt ? b.updatedAt.slice(0, 10) : undefined,
    }));
}

/**
 * Brands whose sheet name ends in punctuation also answer at a double-hyphen slug
 * ("...-ltd--price-list"). They get a static page too; its canonical points at the main slug.
 * The aliases are listed per brand in crm.config.json.
 */
export function brandAliasPages() {
    return loadCatalogBrands().flatMap((b) => (b.aliases || []).map((alias) => `/wholesale-medicines/pharmaceutical-brands/${alias}`));
}

/** Every indexable page as { path, lastmod? }. */
export function indexablePages() {
    return [
        ...[...STATIC_PAGES, ...CITY_PAGES, ...SEGMENT_PAGES].map((p) => ({ path: p })),
        ...loadBrandPages(),
    ];
}

export const absoluteUrl = (p) => `${SITE.siteUrl}${p}`;
