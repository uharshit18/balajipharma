// Local import: reads the CRM export folder and updates data/brands/*.json (public, committed)
// and data/private/prices.json (trade rate + stock, git-ignored).
//   npm run crm:import                      (folder from crm.config.json)
//   npm run crm:import -- --source <folder>  (e.g. a copied sample export)
// If the CRM folder is unreachable (server off), it imports from the local copy in data/crm-snapshot/,
// which every successful import from the CRM folder refreshes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog, parseExport, serialise } from './core.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = JSON.parse(fs.readFileSync(path.join(APP, 'crm.config.json'), 'utf8'));
const argSource = process.argv.indexOf('--source');
const SNAPSHOT_DIR = path.join(APP, 'data', 'crm-snapshot');
let source = argSource > -1 ? process.argv[argSource + 1] : process.env.CRM_DIR || config.source.dir;
const live = argSource === -1 && fs.existsSync(path.join(source, config.source.productsFile));
if (argSource === -1 && !live) {
    if (!fs.existsSync(path.join(SNAPSHOT_DIR, config.source.productsFile))) {
        console.error(`CRM folder ${source} not reachable and no local snapshot yet (run npm run crm:snapshot while the server is on).`);
        process.exit(1);
    }
    console.log(`CRM folder ${source} not reachable - using local snapshot ${SNAPSHOT_DIR}`);
    source = SNAPSHOT_DIR;
}

const brandsDir = path.join(APP, 'data', 'brands');
const privateDir = path.join(APP, 'data', 'private');
const manifestFile = path.join(brandsDir, '_manifest.json');
const sheetFile = path.join(APP, 'data', 'sheet-products.json');

const productsFile = path.join(source, config.source.productsFile);
const stockFile = path.join(source, config.source.stockFile);
const productsText = fs.readFileSync(productsFile, 'utf8');
const stockText = fs.readFileSync(stockFile, 'utf8');
const result = buildCatalog({
    config,
    productsRows: parseExport(productsText),
    stockRows: parseExport(stockText),
    previous: fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : null,
    sheet: fs.existsSync(sheetFile) ? JSON.parse(fs.readFileSync(sheetFile, 'utf8')) : null,
    now: new Date().toISOString(),
    syncedAt: fs.statSync(stockFile).mtime.toISOString(),
});

fs.mkdirSync(brandsDir, { recursive: true });
fs.mkdirSync(privateDir, { recursive: true });
for (const [name, content] of Object.entries(result.files)) {
    if (content === null) fs.rmSync(path.join(brandsDir, name), { force: true });
    else fs.writeFileSync(path.join(brandsDir, name), serialise(content));
}
for (const slug of result.removed) fs.rmSync(path.join(brandsDir, `${slug}.json`), { force: true });
fs.writeFileSync(path.join(privateDir, 'prices.json'), JSON.stringify(result.privateData));

// Read live from the CRM folder and parsed fine: keep that exact data as the local snapshot.
if (live) {
    fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
    const meta = { copiedAt: new Date().toISOString(), source, files: {} };
    for (const [file, text] of [[productsFile, productsText], [stockFile, stockText]]) {
        const stat = fs.statSync(file);
        const to = path.join(SNAPSHOT_DIR, path.basename(file));
        fs.writeFileSync(to, text);
        fs.utimesSync(to, stat.atime, stat.mtime);
        meta.files[path.basename(file)] = { modified: stat.mtime.toISOString(), bytes: stat.size };
    }
    fs.writeFileSync(path.join(SNAPSHOT_DIR, 'snapshot.json'), `${JSON.stringify(meta, null, 1)}\n`);
}

const s = result.stats;
console.log(`CRM import from ${source}${live ? ' (local snapshot refreshed)' : ''}`);
console.log(`  products in export: ${s.products}; on brand pages: ${s.listed}`);
console.log(`  private feed: ${s.withStock} with stock, ${s.withRate} with trade rate (data/private/prices.json)`);
console.log(`  brands changed: ${result.changed.length ? result.changed.join(', ') : 'none'}`);
if (result.removed.length) console.log(`  brands removed from config: ${result.removed.join(', ')}`);
const { allowed, blocked, pending } = result.review;
console.log(`  allowed: ${allowed.length} companies; not allowed: ${blocked.length} (${s.blockedProducts} active products hidden)`);
const top = pending.filter((c) => c.active).slice(0, 10).map((c) => `${c.name || '(no name)'} [${c.code}] ${c.active}`).join('; ');
console.log(`  waiting for a decision (hidden): ${pending.length} companies, ${s.pendingProducts} active products${top ? ` - largest: ${top}` : ''}`);
console.log('  full list: data/brands/_import-log.md');
