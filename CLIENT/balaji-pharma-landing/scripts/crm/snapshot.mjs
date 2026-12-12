// Copies the CRM files the website needs (products + stock) from the CRM server's export folder
// into data/crm-snapshot/ (git-ignored), so imports keep working when the server is off.
// Customer files (party details, outstanding) are deliberately NOT copied.
//   npm run crm:snapshot
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = JSON.parse(fs.readFileSync(path.join(APP, 'crm.config.json'), 'utf8'));
const source = process.env.CRM_DIR || config.source.dir;
export const SNAPSHOT_DIR = path.join(APP, 'data', 'crm-snapshot');

const files = [config.source.productsFile, config.source.stockFile];
fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });

const meta = { copiedAt: new Date().toISOString(), source, files: {} };
for (const name of files) {
    const from = path.join(source, name);
    const to = path.join(SNAPSHOT_DIR, name);
    let stat;
    try {
        stat = fs.statSync(from);
    } catch (err) {
        console.error(`crm:snapshot: cannot reach ${from} (${err.code}). Keeping the existing snapshot.`);
        process.exit(1);
    }
    // Copy to a temp file and check it is complete JSON before replacing the snapshot,
    // so a file the CRM is still writing never overwrites a good copy.
    const tmp = `${to}.tmp`;
    fs.copyFileSync(from, tmp);
    const records = JSON.parse(fs.readFileSync(tmp, 'utf8').replace(/^﻿/, '')).length;
    fs.renameSync(tmp, to);
    fs.utimesSync(to, stat.atime, stat.mtime); // keep the CRM's own timestamp (used as "synced at")
    meta.files[name] = { modified: stat.mtime.toISOString(), bytes: stat.size, records };
    console.log(`crm:snapshot: ${name} (${records} records, CRM time ${stat.mtime.toISOString()})`);
}
fs.writeFileSync(path.join(SNAPSHOT_DIR, 'snapshot.json'), `${JSON.stringify(meta, null, 1)}\n`);
console.log(`crm:snapshot: saved to ${SNAPSHOT_DIR}`);
