import { randomBytes } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { Kysely } from 'kysely';
import { LibsqlDialect } from '@libsql/kysely-libsql';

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

export const auth = betterAuth({
    database: { db, type: 'sqlite' },
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    emailAndPassword: { enabled: true, minPasswordLength: 8, autoSignIn: true },
    user: {
        additionalFields: {
            shopName: { type: 'string', required: true },
            drugLicence: { type: 'string', required: false, defaultValue: '' }, // optional: retailers add it if they have it
            phone: { type: 'string', required: true },
            // Set only by an admin (input: false): new accounts wait for approval.
            approved: { type: 'boolean', required: false, input: false, defaultValue: false },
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
 * Admin = an ADMIN_EMAILS address on an account that is itself approved. Email addresses are not verified, so the
 * email alone is not enough: the first admin account is approved once in the Turso dashboard (see ACCOUNTS.md).
 */
export const isAdmin = (user) => isApproved(user) && adminEmails().includes(String(user.email).toLowerCase());

/** Approved retailers (admins are approved too) may see trade rates and stock. */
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
