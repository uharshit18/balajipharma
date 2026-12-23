import { randomBytes } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { Kysely } from 'kysely';
import { LibsqlDialect } from '@libsql/kysely-libsql';
import { MAIL_READY, sendResetEmail } from './_mail.js';

// Retailer accounts (Better Auth). Production database: Turso (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN).
// Local development: a SQLite file under data/private/ (git-ignored). All secrets come from env vars:
//   BETTER_AUTH_SECRET  long random string;  BETTER_AUTH_URL  https://www.balaji-pharma.in
//   ADMIN_EMAILS        comma-separated emails allowed to approve retailers
export const db = new Kysely({
    dialect: new LibsqlDialect({
        url: process.env.TURSO_DATABASE_URL || 'file:data/private/auth.db',
        authToken: process.env.TURSO_AUTH_TOKEN,
    }),
});

/** Indian mobile number: 10 digits starting 6-9, optionally written with +91, 91 or 0 in front. Stored as the 10 digits. */
export const normaliseMobile = (value) => {
    const digits = String(value ?? '').replace(/[\s()-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};
// A Standard Schema validator (the format Better Auth accepts for a field), without extra packages.
const mobileValidator = {
    '~standard': {
        version: 1,
        vendor: 'balaji-pharma',
        validate: (value) => {
            const mobile = normaliseMobile(value);
            return mobile ? { value: mobile } : { issues: [{ message: 'Enter a valid 10-digit Indian mobile number.' }] };
        },
    },
};

const MAX_RESET_EMAILS_PER_HOUR = 3; // per account, so nobody can flood an inbox or use up the Gmail allowance

/** Emails the link to /reset-password. The token goes after "#", so it never reaches server logs. */
async function sendResetPassword({ user, token }) {
    // Reset tokens live for 1 hour, so the unexpired ones (this one included) are the last hour's requests.
    const recent = await db
        .selectFrom('verification')
        .select('id')
        .where('value', '=', user.id)
        .where('identifier', 'like', 'reset-password:%')
        .where('expiresAt', '>', new Date().toISOString())
        .execute();
    if (recent.length > MAX_RESET_EMAILS_PER_HOUR) return;
    await sendResetEmail(user.email, `${process.env.BETTER_AUTH_URL}/reset-password#token=${token}`);
}

export const auth = betterAuth({
    database: { db, type: 'sqlite' },
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        autoSignIn: true,
        ...(MAIL_READY ? { sendResetPassword } : {}),
        resetPasswordTokenExpiresIn: 3600,
        revokeSessionsOnPasswordReset: true,
    },
    user: {
        additionalFields: {
            shopName: { type: 'string', required: true },
            drugLicence: { type: 'string', required: false, defaultValue: '' }, // optional: retailers add it if they have it
            phone: { type: 'string', required: true, validator: { input: mobileValidator } },
            // Trade rates + stock: on for every new account (owner's rule, 15 Dec 2026). An admin can switch it off (block).
            approved: { type: 'boolean', required: false, input: false, defaultValue: true },
            // Admin rights: set by hand in the database only, never by signing up (see ACCOUNTS.md).
            admin: { type: 'boolean', required: false, input: false, defaultValue: false },
        },
    },
    // The session is read from a signed cookie for 60 s before going back to the database, so /api/stock
    // stays fast. Approvals apply at once (see currentUser fresh); a revocation applies within a minute.
    session: { cookieCache: { enabled: true, maxAge: 60 } },
    // Limits login / sign-up attempts per IP. Stored in the database so the limit holds across serverless instances.
    rateLimit: { storage: 'database' },
});

const adminEmails = () =>
    (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

const isApproved = (user) => Boolean(user && (user.approved === true || user.approved === 1));

/**
 * Admin = an ADMIN_EMAILS address on an account whose `admin` flag was set by hand in the Turso dashboard.
 * Every new account gets trade access, and email addresses are not verified, so neither is enough on its own.
 */
export const isAdmin = (user) =>
    isApproved(user) && Boolean(user.admin === true || user.admin === 1) && adminEmails().includes(String(user.email).toLowerCase());

/** Retailers whose access is not blocked (every new account) may see trade rates and stock. */
export const canSeeTrade = (user) => isApproved(user);

/** Sets a new random password for a user (admin reset), ends their sessions and returns the password once. */
export async function setTemporaryPassword(userId) {
    const password = randomBytes(9).toString('base64url'); // 12 characters
    const ctx = await auth.$context;
    await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(password));
    await db.deleteFrom('session').where('userId', '=', userId).execute();
    return password;
}

/**
 * The signed-in user for a Node/Vercel request, or null.
 * fresh: read from the database instead of the cookie cache, and refresh that cache cookie on the response.
 */
export async function currentUser(req, res, fresh = false) {
    if (!fresh) {
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        return session?.user || null;
    }
    const { headers, response } = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
        query: { disableCookieCache: true },
        returnHeaders: true,
    });
    const cookies = headers?.getSetCookie?.() || [];
    if (cookies.length && res) res.setHeader('Set-Cookie', cookies);
    return response?.user || null;
}

/** Reads a small JSON request body from the raw stream. */
export async function readJson(req) {
    let raw = '';
    for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 10_000) throw new Error('Body too large');
    }
    return raw ? JSON.parse(raw) : {};
}
