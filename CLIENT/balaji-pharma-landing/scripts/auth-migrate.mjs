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
const { auth } = await import('../api/_auth.js');
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
console.log(`auth:migrate: ${toBeCreated.length} table(s) to create, ${toBeAdded.length} to update`);
await runMigrations();
console.log('auth:migrate: done');
