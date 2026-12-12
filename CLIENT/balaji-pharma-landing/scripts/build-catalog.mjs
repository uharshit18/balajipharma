// First build step: assembles public/master-data.json (the catalogue the site and its search read)
// from the per-brand files in data/brands/. Public fields only: trade rate and stock come from /api/stock.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(APP, 'data', 'brands');
const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));

const brands = [];
const products = [];
let latest = 0;

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const b = read(file);
    latest = Math.max(latest, Date.parse(b.updatedAt) || 0);
    brands.push({
        companyName: b.sheetName,
        sheetName: b.sheetName,
        name: b.name,
        slug: b.slug,
        aliases: b.aliases || [],
        updatedAt: b.updatedAt,
        ...(b.legacy ? { legacy: true } : {}),
        productCount: 'View Catalog',
    });
    for (const p of b.products) {
        products.push({
            productName: p.name,
            mrp: p.mrp ? String(p.mrp) : '',
            saleRate: '',
            packing: p.pack,
            division: b.sheetName,
            productCode: p.code,
            composition: p.composition,
            brandName: b.sheetName,
            brandSlug: b.slug,
        });
    }
}

// Active products of CRM companies without a brand page: searchable, not linked to a page.
if (fs.existsSync(path.join(dir, '_unassigned.json'))) {
    for (const p of read('_unassigned.json').products) {
        products.push({
            productName: p.name,
            mrp: p.mrp ? String(p.mrp) : '',
            saleRate: '',
            packing: p.pack,
            division: p.company,
            productCode: p.code,
            composition: p.composition,
            brandName: p.company,
            brandSlug: '',
        });
    }
}

fs.writeFileSync(path.join(APP, 'public', 'master-data.json'), JSON.stringify({ brands, products, lastUpdated: latest }));
console.log(`build-catalog: ${brands.length} brands, ${products.length} products -> public/master-data.json`);
