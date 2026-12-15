# Retailer accounts (trade rates and stock)

Trade rates and stock are shown to **every logged-in retailer** (owner's rule, 15 Dec 2026: no approval step). Visitors who are not logged in see the product, pack and MRP, plus a "Login for trade price" button.

- **Registration.** Retailers sign up at `/register` with their name, shop name, mobile number, email and password; the drug licence number is optional. The mobile number must be a valid 10-digit Indian mobile (6-9 first digit; +91 or 0 in front is accepted) and the email must be well-formed. Neither is verified by an SMS or email code, which would need a paid SMS / email service.
- **Access.** Every new account sees trade rates and stock at once. At `/admin/retailers` you can **block** an account (and unblock it later); blocking ends its sessions immediately.
- **Access control.** `/api/stock` serves data only to logged-in accounts that are not blocked. Everyone else gets 401 or 403, and the CDN never caches the responses.
- **Timing.** Unblocking takes effect immediately; blocking ends the account's sessions at once.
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

### Admins
Admin rights are never given by signing up: an account is an admin only when its email is in `ADMIN_EMAILS` **and** its `admin` column is set to `1` by hand.
1. Register at `/register` with the email set in `ADMIN_EMAILS`.
2. In Turso, open `balaji-pharma-auth` → **Edit Data** → **SQL console** and run `UPDATE user SET admin = 1 WHERE email = 'your-admin-email';`
3. Log out and in again, then open `/admin/retailers`.

Done on 15 Dec 2026 for balajipharmabhl@gmail.com.

## Local development
Without `TURSO_DATABASE_URL`, everything uses a local file, `data/private/auth.db` (git-ignored). Run `npm run auth:migrate` once to create it.
