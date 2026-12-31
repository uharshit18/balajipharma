// First build step: turns data/brands/*.json (from the CRM import) into the small public files the site fetches.
//   public/data/brands/<slug>.json  one brand, only the columns its page shows (also written for alias slugs)
//   public/data/brands/index.json   brand list for the brand index page, routes and sitemap
//   public/data/search-docs.json    compact search documents; the browser builds a MiniSearch index from them on first focus
//   src/config/topBrands.json       the owner's footer brands (site.config.json footerBrands), with their names
//   content/brands/STATUS.md        which brands still need their 150-300 words of copy (content/brands/<slug>.md)
// No trade rates or stock here: those come from /api/stock. No ingredients either (owner's choice).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(APP, 'data', 'brands');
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

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'brands'), { recursive: true });

const index = [];
// Search documents: groups = [slug, name] (brands, then companies without a page); products = [groupIdx, name, pack, mrp, code]
const groups = [];
const products = [];
for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const b = read(path.join(src, file));
    hidden.push(...b.products.filter(isHidden).map((p) => `${b.name}: ${p.name}`));
    b.products = b.products.filter((p) => !isHidden(p));
    const copy = readCopy(b.slug);
    copyStatus.push({ slug: b.slug, name: b.name, count: b.products.length, legacy: Boolean(b.legacy), words: copy?.words || 0 });
    const compact = {
        slug: b.slug,
        name: b.name,
        logo: logoFor(b),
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
        logo: compact.logo,
        count: b.products.length,
        updatedAt: b.updatedAt,
        ...(b.legacy ? { legacy: true } : {}),
        ...(b.aliases?.length ? { aliases: b.aliases } : {}),
    });
    const g = groups.push([b.slug, b.name]) - 1;
    for (const p of b.products) products.push([g, p.name, p.pack, p.mrp || 0, p.code]);
}
index.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(out, 'brands', 'index.json'), JSON.stringify(index));

fs.writeFileSync(path.join(out, 'search-docs.json'), JSON.stringify({ brandCount: index.length, groups, products }));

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

console.log(`build-data-files: ${hidden.length} non-medicine items hidden: ${hidden.join('; ')}`);
const kb = (f) => `${Math.round(fs.statSync(f).size / 1024)} KB`;
console.log(`build-data-files: ${index.length} brands, ${products.length} searchable products; search-docs ${kb(path.join(out, 'search-docs.json'))}`);
console.log(`build-data-files: brand copy ${ok.length}/${copyStatus.length} present, ${outOfRange.length} outside ${COPY_MIN}-${COPY_MAX} words, ${missing.length} missing (content/brands/STATUS.md)`);
