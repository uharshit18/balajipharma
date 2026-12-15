// Reads the owner's Google Sheet (one tab per brand; crm.config.json "sheet.id", tabs = each brand's sheetName
// and mergedSheetNames) and writes data/sheet-products.json, which the importer treats as the brand's base list:
//   codes - CRM product codes the sheet lists for that brand page: always listed, even with no stock or price
//   items - sheet rows with no CRM code: listed by name (no price, "ask for availability")
// A code goes to the page of its CRM division (or productBrand), not necessarily the tab it is in.
// Excluded companies are skipped. Run when the sheet changes:  npm run crm:sheet
// Plain Node 18+, no npm packages. The sheet must be viewable by anyone with the link.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseExport } from './core.mjs';
import { normalisePack } from './packing.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = JSON.parse(fs.readFileSync(path.join(APP, 'crm.config.json'), 'utf8'));
const crmDir = fs.existsSync(path.join(config.source.dir, config.source.productsFile)) ? config.source.dir : path.join(APP, 'data', 'crm-snapshot');
const companyOf = new Map(parseExport(fs.readFileSync(path.join(crmDir, config.source.productsFile), 'utf8')).map((r) => [String(r[config.columns.code]).trim(), String(r[config.columns.companyCode]).trim()]));

export const parseCSV = (text) => {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (ch === '"') quoted = false; else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
        else if (ch !== '\r') field += ch;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows;
};

const tabCsv = async (tab) => {
    const url = `https://docs.google.com/spreadsheets/d/${config.sheet.id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`sheet tab "${tab}" -> HTTP ${res.status}`);
    const [header, ...rows] = parseCSV(await res.text());
    const col = (name) => header.indexOf(name);
    const [ni, pi, ci] = [col('Product Name'), col('Packing'), col('ProductCode')];
    if (ni < 0 || ci < 0) throw new Error(`sheet tab "${tab}" has no Product Name / ProductCode column (wrong tab name?)`);
    return rows.map((r) => ({ name: (r[ni] || '').trim(), pack: (r[pi] || '').trim(), code: (r[ci] || '').trim() })).filter((r) => r.name);
};

const excluded = new Set(config.excludeCompanies || []);
const brandOf = new Map();
for (const [slug, b] of Object.entries(config.brands)) for (const code of b.companies) brandOf.set(code, slug);
const out = {};
const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
for (const [slug, b] of Object.entries(config.brands)) {
    if (!b.companies.length) continue; // legacy page: keeps its own file
    for (const tab of [b.sheetName, ...(b.mergedSheetNames || [])].filter(Boolean)) {
        for (const row of await tabCsv(tab)) {
            if (row.code) {
                const company = companyOf.get(row.code);
                const target = company && !excluded.has(company) ? config.productBrand?.[row.code] || brandOf.get(company) : null;
                if (target) (out[target] ||= { codes: [], items: [] }).codes.push(row.code);
            } else {
                const entry = (out[slug] ||= { codes: [], items: [] });
                if (!entry.items.some(([n]) => norm(n) === norm(row.name))) entry.items.push([row.name, normalisePack(row.pack)]);
            }
        }
    }
}
for (const e of Object.values(out)) e.codes = [...new Set(e.codes)].sort();
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(path.join(APP, 'data', 'sheet-products.json'), `${JSON.stringify(sorted, null, 1)}\n`);
const count = (k) => Object.values(sorted).reduce((n, e) => n + e[k].length, 0);
console.log(`data/sheet-products.json: ${Object.keys(sorted).length} brands, ${count('codes')} coded products, ${count('items')} uncoded rows`);
