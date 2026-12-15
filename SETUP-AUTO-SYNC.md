# Set up automatic product and stock updates

After this one-time setup, the website updates itself from the CRM with nobody touching it:

- **Every 15 minutes during the working day**, a small program on an office computer reads the CRM export (`\\192.168.29.240\apiint\1Products.json` and `1Stocks.json`).
- **Stock and trade rates** go to a private Turso database, and logged-in retailers see them within about a minute.
- **Product changes** (new products, MRP, pack, name) are committed to GitHub, and Vercel rebuilds the site in about a minute.
- **Brand rules are applied every time:** only brands you allowed are shown, new companies stay hidden, and `data/brands/_import-log.md` records what was allowed and what was not.

Total setup time: about 45 minutes. You need:
- the office computer
- your GitHub login
- your Turso login (database `balaji-stock`)
- your Vercel login

---

## Step 0. Put the new website code on GitHub (I do this when you approve)

The office program reads its rules (`crm.config.json`) from the **main** branch on GitHub. The new rules are on the `seo-overhaul` branch, which has not been pushed yet.

**Order:** approve the push → check the preview on Vercel → merge into main. Only then switch on Step 3.

---

## Step 1. Turso: the private stock database (done 15 Dec)

Stock and trade rates are kept in their own Turso database, **balaji-stock** (free plan, Mumbai). Google Cloud is no longer used: that project's free trial ended and its billing account is closed.

- **Database address (not secret):** `libsql://balaji-stock-ajainoppo.aws-ap-south-1.turso.io`
- **Two tokens** (created by you in the Turso dashboard, never stored in the repo):
  - **Read & Write:** for the office computer (`STOCK_DB_TOKEN` in `run-sync.cmd`).
  - **Read Only:** for the website (Vercel).
- **Vercel → the project → Settings → Environment Variables**, for Production and Preview:
  - `STOCK_DB_URL` = the address above (type Config)
  - `STOCK_DB_TOKEN` = the **Read Only** token (type Secret)
- The office program creates its one table (`stock_feed`) on its first run.
- **Old Google Cloud bucket** `balaji-pharma-stock-data`: public access was removed on 15 Dec (it had been readable by anyone). It is no longer used.

## Step 2. GitHub: a token for the office computer (5 min)

1. Go to GitHub → your picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Fill it in:
   - **Name:** `balaji-office-sync`.
   - **Expiration:** the longest your account allows. Put a calendar reminder a week before it expires, because this is the one thing you must renew by hand.
   - **Repository access:** Only select repositories → `uharshit18/balajipharma`.
   - **Permissions → Contents:** Read and write. Nothing else.
3. Copy the token (it starts with `github_pat_`). GitHub shows it only once.

## Step 3. The office computer (20 min)

Use a computer that is **switched on during business hours** and can open `\\192.168.29.240\apiint`. The CRM server itself is best.

1. **Install Node.js:** go to https://nodejs.org, download the **LTS** version for Windows and install it with the default options.
2. **Create the folder `C:\balaji-sync`** and copy these files into it (no key file is needed):
   - `core.mjs`, `packing.mjs` and `sync.mjs`, from `CLIENT/balaji-pharma-landing/scripts/crm/` in the repo
3. **Create `C:\balaji-sync\run-sync.cmd`** in Notepad, with your token pasted in:
   ```bat
   @echo off
   set GITHUB_TOKEN=github_pat_PASTE_YOUR_TOKEN_HERE
   set STOCK_DB_URL=libsql://balaji-stock-ajainoppo.aws-ap-south-1.turso.io
   set STOCK_DB_TOKEN=PASTE_THE_READ_AND_WRITE_TURSO_TOKEN_HERE
   set GITHUB_BRANCH=main
   node C:\balaji-sync\sync.mjs >> C:\balaji-sync\sync.log 2>&1
   ```
   **Lock the folder down:** right-click `C:\balaji-sync` → Properties → Security. Remove access for everyone except the administrator account that will run the task.
4. **Test without changing anything.** Open Command Prompt and run:
   ```bat
   set DRY_RUN=1
   C:\balaji-sync\run-sync.cmd
   type C:\balaji-sync\sync.log
   ```
   - **What success looks like:** the log shows the private feed counts (with stock, with rate) and either "public catalogue unchanged" or "would commit N file(s)".
   - **"CRM export not readable yet":** the CRM was writing its files at that moment. Run the test again.
   - **"GitHub … 401":** the token is wrong.
   - **"Turso -> 401":** the Turso token is wrong. Use the **Read & Write** one here.
5. **First real run.** Close that Command Prompt so `DRY_RUN` is gone, open a new one, and run `C:\balaji-sync\run-sync.cmd`. Check the log, and check GitHub for a commit named `data(crm): update …`.
6. **Schedule it every 15 minutes, 09:00 to 21:00, every day.** Open Command Prompt **as administrator** and run:
   ```bat
   schtasks /Create /TN "Balaji website sync" /TR "C:\balaji-sync\run-sync.cmd" /SC MINUTE /MO 15 /ST 09:00 /DU 12:00 /RU SYSTEM /F
   ```
   If the CRM folder is a network share, `SYSTEM` may not be able to open it. In that case, use this instead, with a Windows account that can open the share:
   ```bat
   schtasks /Create /TN "Balaji website sync" /TR "C:\balaji-sync\run-sync.cmd" /SC MINUTE /MO 15 /ST 09:00 /DU 12:00 /RU "COMPUTERNAME\username" /RP * /F
   ```
   (`/RP *` asks for the password once.)
7. **Task settings.** Open **Task Scheduler → Balaji website sync → Properties** and set:
   - **General:** "Run whether user is logged on or not".
   - **Settings:** "If the task is already running: Do not start a new instance".
   - **Settings:** "Run task as soon as possible after a scheduled start is missed".
   - **Conditions:** untick "Start the task only if the computer is on AC power".
8. **Power settings.** Windows Settings → System → Power: set Sleep to **Never** during working hours, so the computer does not sleep.

## Step 4. Daily safety rebuild (5 min)

This rebuilds the whole site at 03:00 every night, in case a deploy ever failed.

1. In **Vercel → the project → Settings → Git → Deploy Hooks**, create a hook named `nightly` for branch `main`, then copy its URL.
2. In **GitHub → the repo → Settings → Secrets and variables → Actions → New repository secret**, set the name to `VERCEL_DEPLOY_HOOK_URL` and paste the URL as the value.

---

## After setup: what happens on its own

| Change in the CRM | What the website does | How fast |
|---|---|---|
| Stock or trade rate | Retailers see the new figures | About 1 minute |
| New product of a brand you serve (with stock, MRP or rate) | Appears on that brand page; in-stock and priced items on top | About 2 minutes (commit + Vercel build) |
| MRP, pack or name change | Brand page updated, with its "Last updated" date | About 2 minutes |
| New company or division in the CRM | **Hidden** and listed under "Waiting for a decision" in `data/brands/_import-log.md` | Next run |
| Company you marked "not served" | Never shown | Always |

## What still needs a person (rarely)

1. **Renew the GitHub token** before it expires (Step 2), and paste the new one into `run-sync.cmd`.
2. **New companies:**
   - Once in a while, open `data/brands/_import-log.md` on GitHub.
   - If a company under "Waiting for a decision" is one you serve, tell me (or add its code to a brand in `crm.config.json`).
   - Until then it stays hidden, which is safe by default.
3. **If you edit the Google Sheet** (for example to add missing product codes), run `npm run crm:sheet` on a computer with the repo, then commit.

## How to check it is working

- **Log file:** `C:\balaji-sync\sync.log` gets a line about every 15 minutes during the day.
- **GitHub:** the repo shows `data(crm): update …` commits from the token's account when products change.
- **Website:** a brand page's "Last updated" date moves when its products change.
- **If nothing happens for a day:**
  - Is the office computer on?
  - Is the task enabled in Task Scheduler?
  - What does the last line of `sync.log` say?
