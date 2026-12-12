// First build step: turns data/brands/*.json (from the CRM import) into the small public files the site fetches.
//   public/data/brands/<slug>.json  one brand, only the columns its page shows (also written for alias slugs)
//   public/data/brands/index.json   brand list for the brand index page, routes and sitemap
//   public/data/search-docs.json    compact search documents; the browser builds a MiniSearch index from them on first focus
// No trade rates or stock here: those come from /api/stock.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(APP, 'data', 'brands');
const out = path.join(APP, 'public', 'data');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const logoMap = read(path.join(APP, 'src', 'data', 'logoMap.json'));

const snake = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const logoFor = (b) => {
    const file = logoMap[kebab(b.sheetName)] || logoMap[snake(b.sheetName)] || logoMap[b.slug.replace(/-price-list$/, '')];
    return file ? `/brands/${file}` : null;
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'brands'), { recursive: true });

const index = [];
// Search documents: groups = [slug, name] (brands, then companies without a page); products = [groupIdx, name, pack, mrp, composition, code]
const groups = [];
const products = [];
for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const b = read(path.join(src, file));
    const compact = {
        slug: b.slug,
        name: b.name,
        logo: logoFor(b),
        updatedAt: b.updatedAt,
        ...(b.legacy ? { legacy: true } : {}),
        products: b.products.map((p) => [p.code, p.name, p.pack, p.mrp || 0, p.composition]),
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
    for (const p of b.products) products.push([g, p.name, p.pack, p.mrp || 0, p.composition, p.code]);
}
index.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(out, 'brands', 'index.json'), JSON.stringify(index));

// Active products of CRM companies without a brand page: searchable, no page link.
const unassignedFile = path.join(src, '_unassigned.json');
if (fs.existsSync(unassignedFile)) {
    const companyGroup = new Map();
    for (const p of read(unassignedFile).products) {
        if (!companyGroup.has(p.company)) companyGroup.set(p.company, groups.push(['', p.company]) - 1);
        products.push([companyGroup.get(p.company), p.name, p.pack, p.mrp || 0, p.composition, p.code]);
    }
}

fs.writeFileSync(path.join(out, 'search-docs.json'), JSON.stringify({ brandCount: index.length, groups, products }));

const kb = (f) => `${Math.round(fs.statSync(f).size / 1024)} KB`;
console.log(`build-data-files: ${index.length} brands, ${products.length} searchable products; search-docs ${kb(path.join(out, 'search-docs.json'))}`);
