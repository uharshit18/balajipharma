# Retailer accounts (trade rates and stock)

Trade rates and stock are shown to **every logged-in retailer** (owner's rule, 15 Dec 2026: no approval step). Visitors who are not logged in see the product, pack and MRP, plus a "Login for trade price" button.

- **Registration.** Retailers sign up at `/register` with their name, shop name, mobile number, email and password; the drug licence number is optional. The mobile number must be a valid 10-digit Indian mobile (6-9 first digit; +91 or 0 in front is accepted) and the email must be well-formed. Neither is verified by an SMS or email code, which would need a paid SMS / email service.
- **Access.** Every new account sees trade rates and stock at once. At `/admin/retailers` you can **block** an account (and unblock it later); blocking ends its sessions immediately.
- **Access control.** `/api/stock` serves data only to logged-in accounts that are not blocked. Everyone else gets 401 or 403, and the CDN never caches the responses.
- **Timing.** Unblocking takes effect immediately; blocking ends the account's sessions at once.
- **Rate limiting.** Login and sign-up attempts are limited per IP address, and the limit is stored in the database.
- **Login with Google / Facebook.** Each button shows once its two env vars below are set and the site is redeployed. A first login opens `/welcome`, which asks for the pharmacy name, drug licence and mobile number, all optional. If the email already has a password account, the retailer must log in with the password, or reset it once by email; after that the Google button works for that account too (Facebook does not, as it does not confirm emails).
- **Forgotten passwords.** The login page links to `/forgot-password`: the retailer enters their email and gets a link to `/reset-password`. The link works once, expires in 1 hour and logs the account out everywhere. Emails go out from the shop's Gmail (`api/_mail.js`), at most 3 an hour per account. Without the two `GMAIL_…` env vars below, the page asks the retailer to WhatsApp or call instead. For a retailer who has lost their email, **Reset password** on `/admin/retailers` still sets a temporary password and shows it to you once.

Built with [Better Auth](https://github.com/better-auth/better-auth). The code lives in `api/_auth.js`, `api/auth/[...all].js`, `api/me.js` and `api/retailers.js`. The database is [Turso](https://turso.tech) (SQLite-compatible), and the Vercel functions run in Mumbai (`bom1`, set in `vercel.json`) next to it.

## Setup (Production)

| Where | What | Status |
|---|---|---|
| Turso | Database `balaji-pharma-auth`, region AWS Mumbai | done |
| Vercel env | `TURSO_DATABASE_URL`, `BETTER_AUTH_URL` = `https://www.balaji-pharma.in`, `ADMIN_EMAILS` | done |
| Vercel env (type **Secret**) | `TURSO_AUTH_TOKEN`: in Turso, open the database, click **Create Token** and choose Read & Write | done |
| Vercel env (type **Secret**) | `BETTER_AUTH_SECRET`: a long random string | done |
| Vercel env | `GMAIL_USER`: the Gmail address that sends password reset emails | **to do** |
| Vercel env (type **Secret**) | `GMAIL_APP_PASSWORD`: a Google App password for that address (Google Account → Security → 2-Step Verification → App passwords) | **to do** |
| Vercel env | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (Secret): Google Cloud → Google Auth Platform → Clients; redirect address `https://www.balaji-pharma.in/api/auth/callback/google` | **to do** |
| Vercel env | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` (Secret): Meta for Developers app; redirect address `https://www.balaji-pharma.in/api/auth/callback/facebook` | **to do** |

The tables are created automatically: every Vercel build ends with `node scripts/auth-migrate.mjs --if-configured`, which adds any missing tables or columns.

### Admins
Admin rights are never given by signing up: an account is an admin only when its email is in `ADMIN_EMAILS` **and** its `admin` column is set to `1` by hand.
1. Register at `/register` with the email set in `ADMIN_EMAILS`.
2. In Turso, open `balaji-pharma-auth` → **Edit Data** → **SQL console** and run `UPDATE user SET admin = 1 WHERE email = 'your-admin-email';`
3. Log out and in again, then open `/admin/retailers`.

Done on 15 Dec 2026 for balajipharmabhl@gmail.com.

## SEO progress and log (`/admin/seo`)
Admins see clicks, times shown, position and pages in Google there, with a dated log. `api/_seo-sync.js` collects the figures from Google Search Console once a day (cron job in `vercel.json`, between 6:30 and 7:30 am IST, and also when the page is opened and today's figures are missing) and keeps them in the accounts database, so they outlast Google's 16 months.

- **Access.** It uses the service account in `GOOGLE_CLIENT_EMAIL` + `GOOGLE_PRIVATE_KEY`. The "Google Search Console API" must be enabled in that account's Google Cloud project, and its email added under Search Console → Settings → Users and permissions. If anything is missing, the page shows Google's answer and the account used.
- **Log of work done.** Add a line to `src/pages/account/seoWork.ts` for each new piece of SEO work.

## Local development
Without `TURSO_DATABASE_URL`, everything uses a local file, `data/private/auth.db` (git-ignored). Run `npm run auth:migrate` once to create it.
