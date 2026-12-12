# Retailer accounts (trade rates and stock)

Trade rates and stock are shown only to **approved, logged-in retailers**. Everyone else sees the product, pack and MRP, plus a "Login for trade price" button.

- Retailers register at `/register` with their name, shop name, drug licence number, mobile number, email and password.
- New accounts wait for approval. You approve them at `/admin/retailers` after checking the drug licence.
- `/api/stock` returns data only to approved retailers (and admins). Everyone else gets 401 or 403, and responses are never cached by the CDN.
- An approval takes effect immediately. A revocation takes effect within one minute: the session check uses a signed 60-second cookie, which keeps every page fast.

Built with [Better Auth](https://github.com/better-auth/better-auth). The code lives in `api/_auth.js`, `api/auth/[...all].js`, `api/me.js` and `api/retailers.js`. The database is [Turso](https://turso.tech) (SQLite-compatible).

## One-time setup

1. **Turso.** Create a free account and a database (choose the Mumbai region if it is offered). Then get the URL and a token:
   ```
   turso db show <db-name> --url
   turso db tokens create <db-name>
   ```
2. **Vercel → Project → Settings → Environment Variables** (Production):

   | Variable | Value |
   |---|---|
   | `TURSO_DATABASE_URL` | the `libsql://…` URL from step 1 |
   | `TURSO_AUTH_TOKEN` | the token from step 1 |
   | `BETTER_AUTH_SECRET` | a long random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `BETTER_AUTH_URL` | `https://www.balaji-pharma.in` |
   | `ADMIN_EMAILS` | your email address(es), comma-separated |

3. **Create the tables** once, from a computer with this repo and Node installed:
   ```
   set TURSO_DATABASE_URL=libsql://...
   set TURSO_AUTH_TOKEN=...
   set BETTER_AUTH_SECRET=...
   npm run auth:migrate
   ```
   Run it again after upgrading `better-auth`.
4. **Become admin.** Register at `/register` using an email listed in `ADMIN_EMAILS`. Then `/admin/retailers` shows every account with **Approve** and **Revoke** buttons.

## Local development
Without `TURSO_DATABASE_URL`, everything uses a local file, `data/private/auth.db` (git-ignored). Run `npm run auth:migrate` once to create it.
