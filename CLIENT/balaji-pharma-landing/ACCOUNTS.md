# Retailer accounts (trade rates and stock)

Trade rates and stock are shown only to **approved, logged-in retailers**. Everyone else sees the product, pack and MRP, plus a "Login for trade price" button.

- **Registration.** Retailers sign up at `/register` with their name, shop name, mobile number, email and password; the drug licence number is optional. New accounts wait for approval, and you approve them at `/admin/retailers` (check the licence when one is given).
- **Access control.** `/api/stock` serves data only to approved accounts. Everyone else gets 401 or 403, and the CDN never caches the responses.
- **Timing.** An approval takes effect immediately. A revocation takes effect within one minute, because the session check uses a signed 60-second cookie, which keeps every page fast.
- **Rate limiting.** Login and sign-up attempts are limited per IP address, and the limit is stored in the database.
- **Forgotten passwords.** The login page asks the retailer to WhatsApp or call you. On `/admin/retailers`, **Reset password** sets a new temporary password and shows it to you once. Send it to the retailer, who can then change it under **My account**. There is no reset by email, because sending email would need a mail service.

Built with [Better Auth](https://github.com/better-auth/better-auth). The code lives in `api/_auth.js`, `api/auth/[...all].js`, `api/me.js` and `api/retailers.js`. The database is [Turso](https://turso.tech) (SQLite-compatible), and the Vercel functions run in Mumbai (`bom1`, set in `vercel.json`) next to it.

## Setup (Production)

| Where | What | Status |
|---|---|---|
| Turso | Database `balaji-pharma-auth`, region AWS Mumbai | done |
| Vercel env | `TURSO_DATABASE_URL`, `BETTER_AUTH_URL` = `https://www.balaji-pharma.in`, `ADMIN_EMAILS` | done |
| Vercel env (type **Secret**) | `TURSO_AUTH_TOKEN`: in Turso, open the database, click **Create Token** and choose Read & Write | done |
| Vercel env (type **Secret**) | `BETTER_AUTH_SECRET`: a long random string | done |

The tables are created automatically: every Vercel build ends with `node scripts/auth-migrate.mjs --if-configured`, which adds any missing tables or columns.

### The first admin (once, after the first deploy)
Email addresses are not verified, so an `ADMIN_EMAILS` address only gets admin rights once that account is **approved**. Without this rule, a stranger could register with your email before you do.
1. Register at `/register` with the email set in `ADMIN_EMAILS`.
2. In Turso, open `balaji-pharma-auth` → **Edit Data** → table `user`. Set `approved` to `1` on your row, then save.
3. Open `/admin/retailers`. It now works, and you approve everyone else from there.

If registration with your email says it is already taken, someone registered it before you. Delete that row in **Edit Data** and register again.

## Local development
Without `TURSO_DATABASE_URL`, everything uses a local file, `data/private/auth.db` (git-ignored). Run `npm run auth:migrate` once to create it.
