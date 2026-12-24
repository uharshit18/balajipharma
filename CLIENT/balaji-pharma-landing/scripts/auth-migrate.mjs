// Creates / updates the retailer-account tables (run once, and after upgrading better-auth):
//   TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... BETTER_AUTH_SECRET=... npm run auth:migrate
// Without TURSO_DATABASE_URL it migrates the local development database (data/private/auth.db).
// The Vercel build runs it with --if-configured: it migrates Turso when TURSO_DATABASE_URL is set, else skips.
import fs from 'node:fs';
import { getMigrations } from 'better-auth/db/migration';

if (process.argv.includes('--if-configured') && !process.env.TURSO_DATABASE_URL) {
    console.log('auth:migrate: TURSO_DATABASE_URL not set, skipped');
    process.exit(0);
}
if (!process.env.TURSO_DATABASE_URL) fs.mkdirSync('data/private', { recursive: true });
const { auth, db } = await import('../api/_auth.js');
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
console.log(`auth:migrate: ${toBeCreated.length} table(s) to create, ${toBeAdded.length} to update`);
await runMigrations();

// SEO log (api/_seo-sync.js writes it, /admin/seo shows it)
const table = (name) => db.schema.createTable(name).ifNotExists();
await table('seo_daily').addColumn('date', 'text', (c) => c.primaryKey()).addColumn('clicks', 'integer').addColumn('impressions', 'integer').addColumn('position', 'real').execute();
await table('seo_snapshot').addColumn('date', 'text', (c) => c.primaryKey()).addColumn('indexed', 'integer').addColumn('total', 'integer').addColumn('body', 'text').execute();
await table('seo_pages').addColumn('path', 'text', (c) => c.primaryKey()).addColumn('state', 'text').addColumn('indexed', 'integer').addColumn('crawledAt', 'text').addColumn('checkedAt', 'text').execute();
await table('seo_log').addColumn('id', 'integer', (c) => c.primaryKey().autoIncrement()).addColumn('date', 'text').addColumn('text', 'text').execute();
await table('seo_state').addColumn('id', 'integer', (c) => c.primaryKey()).addColumn('attemptAt', 'text').addColumn('error', 'text').execute();
console.log('auth:migrate: done');
