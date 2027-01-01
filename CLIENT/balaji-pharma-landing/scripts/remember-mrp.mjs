// Billing sends MRP 0 once a product sells out. This keeps the last MRP seen for every product code in
// data/last-mrp.json ({ code: mrp }); build-data-files.mjs uses it when a brand file has no MRP.
// Run every night by .github/workflows/remember-mrp.yml. MRPs only: no trade rates here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const FILE = path.join(DATA, 'last-mrp.json');

const last = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const before = Object.keys(last).length;
let updated = 0;
for (const file of fs.readdirSync(path.join(DATA, 'brands')).filter((f) => f.endsWith('.json') && !f.startsWith('_'))) {
    for (const p of JSON.parse(fs.readFileSync(path.join(DATA, 'brands', file), 'utf8')).products) {
        if (!p.code || !p.mrp || last[p.code] === p.mrp) continue;
        last[p.code] = p.mrp;
        updated += 1;
    }
}
const sorted = Object.fromEntries(Object.entries(last).sort(([a], [b]) => (a < b ? -1 : 1)));
fs.writeFileSync(FILE, `${JSON.stringify(sorted, null, 1)}\n`);
console.log(`last-mrp.json: ${before} -> ${Object.keys(last).length} products, ${updated} new or changed`);
