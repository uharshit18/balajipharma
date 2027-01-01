// First build step: turns data/brands/*.json (from the CRM import) into the small public files the site fetches.
//   public/data/brands/<slug>.json  one brand, only the columns its page shows (also written for alias slugs)
//   public/data/brands/index.json   brand list for the brand index page, routes and sitemap
//   public/data/brands/<slug>.svg   a plain name tile for a brand that has no logo file
//   public/data/search-docs.json    compact search documents; the browser builds a MiniSearch index from them on first focus
//   public/data/home.json           homepage: medicines per type (src/config/medicineForms.json) and the latest updated brands
//   src/config/topBrands.json       the owner's footer brands (site.config.json footerBrands), with their names
//   content/brands/STATUS.md        which brands still need their 150-300 words of copy (content/brands/<slug>.md)
//   content/brands/COMPANY-CHECK.md products whose company is not known (product-companies.json)
// Products that billing files in a mixed group ("Common") are first put on their maker's page: scripts/crm/companies.mjs.
// No trade rates or stock here: those come from /api/stock. No ingredients either (owner's choice).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrandLists, readLists } from './crm/companies.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(APP, 'public', 'data');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const logoMap = read(path.join(APP, 'src', 'data', 'logoMap.json'));
const site = read(path.join(APP, 'site.config.json'));
const hideRates = new Set(site.hideRatesFor);

// Gifts, household things and test entries that sit among the medicines in billing (crm.config.json hideProducts).
const { words, names } = read(path.join(APP, 'crm.config.json')).hideProducts;
const tidy = (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const hiddenNames = new Set(names.map(tidy));
const isHidden = ({ name }) => {
    const n = tidy(name);
    return n.replace(/ /g, '').length < 3 || hiddenNames.has(n) || words.some((w) => ` ${n} `.includes(` ${tidy(w)} `));
};
const hidden = [];

// Brand copy: plain text, paragraphs separated by a blank line; lines starting with # are notes and are skipped.
const COPY_DIR = path.join(APP, 'content', 'brands');
const COPY_MIN = 150, COPY_MAX = 300;
const readCopy = (slug) => {
    const file = path.join(COPY_DIR, `${slug}.md`);
    if (!fs.existsSync(file)) return null;
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => !l.startsWith('#')).join('\n');
    const paragraphs = text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return { paragraphs, words: paragraphs.join(' ').split(' ').length };
};
const copyStatus = [];

const snake = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const logoFor = (b) => {
    const file = logoMap[kebab(b.sheetName)] || logoMap[snake(b.sheetName)] || logoMap[b.slug.replace(/-price-list$/, '')];
    return file ? `/brands/${file}` : null;
};

// A brand without a logo file gets its name as a tile: the first word large (only its first letter when it is long)
// and the rest of the name below.
const nameTile = (name) => {
    const first = name.split(' ')[0];
    const [big, small] = first.length > 9 ? [name[0], name] : [first, name.slice(first.length + 1)];
    const line = (text, y, max, fill) => `<text x="96" y="${y}" font-size="${Math.min(max, Math.floor(270 / text.length))}" fill="${fill}">${text.replace(/&/g, '&amp;')}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 112" font-family="Inter,Arial,sans-serif" font-weight="700" text-anchor="middle">${line(big, small ? 62 : 76, 60, '#2563eb')}${small ? line(small, 96, 26, '#0F172A') : ''}</svg>`;
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'brands'), { recursive: true });

// Billing sends MRP 0 for sold-out products, and a product can be listed on two pages: use the MRP another
// page has for the same code, then the last MRP seen (data/last-mrp.json, see remember-mrp.mjs).
const billingLists = readLists(APP);
const knownMrp = new Map(Object.entries(read(path.join(APP, 'data', 'last-mrp.json'))));
for (const b of billingLists) for (const p of b.products) if (p.code && p.mrp) knownMrp.set(p.code, p.mrp);
for (const b of billingLists) for (const p of b.products) p.mrp ||= knownMrp.get(p.code) || 0;

const index = [];
// Search documents: groups = [slug, name] (brands, then companies without a page); products = [groupIdx, name, pack, mrp, code]
const groups = [];
const products = [];
const { lists, unplaced, placed } = loadBrandLists(APP, billingLists);
for (const b of lists) {
    hidden.push(...b.products.filter(isHidden).map((p) => `${b.name}: ${p.name}`));
    b.products = b.products.filter((p) => !isHidden(p));
    const copy = readCopy(b.slug);
    const logoFile = logoFor(b);
    const logo = logoFile || `/data/brands/${b.slug}.svg`;
    if (!logoFile) fs.writeFileSync(path.join(out, 'brands', `${b.slug}.svg`), nameTile(b.name));
    copyStatus.push({ slug: b.slug, name: b.name, count: b.products.length, legacy: Boolean(b.legacy), words: copy?.words || 0 });
    const compact = {
        slug: b.slug,
        name: b.name,
        logo,
        updatedAt: b.updatedAt,
        ...(b.legacy ? { legacy: true } : {}),
        ...(hideRates.has(b.slug) ? { hideRates: true } : {}),
        products: b.products.map((p) => [p.code, p.name, p.pack, p.mrp || 0]),
        ...(copy?.paragraphs.length ? { about: copy.paragraphs } : {}),
    };
    const body = JSON.stringify(compact);
    for (const slug of [b.slug, ...(b.aliases || [])]) fs.writeFileSync(path.join(out, 'brands', `${slug}.json`), body);
    index.push({
        slug: b.slug,
        name: b.name,
        logo,
        count: b.products.length,
        updatedAt: b.updatedAt,
        ...(b.legacy ? { legacy: true } : {}),
        ...(b.fromMixed ? { fromMixed: true } : {}),
        ...(b.aliases?.length ? { aliases: b.aliases } : {}),
    });
    const g = groups.push([b.slug, b.name]) - 1;
    for (const p of b.products) products.push([g, p.name, p.pack, p.mrp || 0, p.code]);
}
// Company not known: found in search, shown without a company.
const unknown = unplaced.filter((p) => !isHidden(p));
hidden.push(...unplaced.filter(isHidden).map((p) => `No company: ${p.name}`));
for (const p of unknown) products.push([groups.length, p.name, p.pack, p.mrp || 0, p.code]);
groups.push(['', '']);

index.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(out, 'brands', 'index.json'), JSON.stringify(index));

fs.writeFileSync(path.join(out, 'search-docs.json'), JSON.stringify({ brandCount: index.length, groups, products }));

// Homepage: how many medicines of each type (whole words in the name, as in utils/catalogSearch.ts) and the
// six price lists that changed last. Left out: old lists that are no longer in the billing software, the generic
// brands (hideRatesFor: the owner promotes ethical brands only) and lists filled from Common (they share its date).
const nameWords = products.map((p) => new Set(p[1].toLowerCase().split(/[^a-z]+/)));
const forms = Object.fromEntries(read(path.join(APP, 'src', 'config', 'medicineForms.json')).map((f) => [f.key, nameWords.filter((w) => f.words.some((x) => w.has(x))).length]));
const updated = index.filter((b) => !b.legacy && b.count >= 5 && !hideRates.has(b.slug) && !b.fromMixed).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.count - a.count).slice(0, 6);
fs.writeFileSync(path.join(out, 'home.json'), JSON.stringify({ forms, updated }));

// A misspelt slug must stop the build: it would publish trade rates the owner wants hidden, or a dead footer link.
const bySlug = new Map(index.map((b) => [b.slug, b]));
for (const key of ['hideRatesFor', 'footerBrands'])
    for (const slug of site[key]) if (!bySlug.has(slug)) throw new Error(`site.config.json ${key}: no brand page "${slug}"`);

// Footer links: the owner's list, in the owner's order.
const topBrands = site.footerBrands.map((slug) => ({ slug, name: bySlug.get(slug).name }));
fs.writeFileSync(path.join(APP, 'src', 'config', 'topBrands.json'), JSON.stringify(topBrands, null, 2) + '\n');

// Brand copy report: missing copy is flagged here, never filled with generated text.
const ok = copyStatus.filter((c) => c.words >= COPY_MIN && c.words <= COPY_MAX);
const outOfRange = copyStatus.filter((c) => c.words && (c.words < COPY_MIN || c.words > COPY_MAX));
const missing = copyStatus.filter((c) => !c.words).sort((a, b) => Number(a.legacy) - Number(b.legacy) || b.count - a.count || a.name.localeCompare(b.name));
const row = (c) => `| ${c.name} | \`content/brands/${c.slug}.md\` | ${c.count}${c.legacy ? ' (legacy)' : ''} |`;
fs.writeFileSync(
    path.join(COPY_DIR, 'STATUS.md'),
    [
        '# Brand copy status (generated by scripts/build-data-files.mjs; do not edit)',
        '',
        `${ok.length} of ${copyStatus.length} brand pages have their ${COPY_MIN}-${COPY_MAX} words of copy. See README.md for how to write it.`,
        '',
        ...(outOfRange.length ? ['## Outside 150-300 words', '', '| Brand | File | Words |', '|---|---|---|', ...outOfRange.map((c) => `| ${c.name} | \`content/brands/${c.slug}.md\` | ${c.words} |`), ''] : []),
        `## Missing (${missing.length}), most products first`,
        '',
        '| Brand | File to create | Products |',
        '|---|---|---|',
        ...missing.map(row),
        '',
    ].join('\n'),
);

fs.writeFileSync(
    path.join(COPY_DIR, 'COMPANY-CHECK.md'),
    [
        '# Products whose company is not known (generated by scripts/build-data-files.mjs; do not edit)',
        '',
        'Billing keeps these in the Common group. They can be found in search, but without a company.',
        "To put one on its company's page, add its brand name under that company in `product-companies.json`.",
        '',
        '| Product | Pack | Billing code |',
        '|---|---|---|',
        ...unknown.map((p) => `| ${p.name} | ${p.pack} | ${p.code} |`),
        '',
    ].join('\n'),
);

console.log(`build-data-files: ${placed.length} products moved from mixed groups to their company, ${unknown.length} without a known company: ${unknown.map((p) => p.name).join('; ')}`);
console.log(`build-data-files: ${hidden.length} non-medicine items hidden: ${hidden.join('; ')}`);
const kb = (f) => `${Math.round(fs.statSync(f).size / 1024)} KB`;
console.log(`build-data-files: ${index.length} brands, ${products.length} searchable products; search-docs ${kb(path.join(out, 'search-docs.json'))}`);
console.log(`build-data-files: brand copy ${ok.length}/${copyStatus.length} present, ${outOfRange.length} outside ${COPY_MIN}-${COPY_MAX} words, ${missing.length} missing (content/brands/STATUS.md)`);
