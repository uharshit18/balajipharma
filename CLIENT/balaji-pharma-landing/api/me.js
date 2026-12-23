import { db, currentUser, canSeeTrade, isAdmin } from './_auth.js';

// The signed-in retailer and what they may see. Never cached.
export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        const user = await currentUser(req, res, true);
        if (!user) return res.status(200).json({ user: null, canSeeTrade: false, admin: false });
        const password = await db.selectFrom('account').select('id').where('userId', '=', user.id).where('providerId', '=', 'credential').executeTakeFirst();
        return res.status(200).json({
            user: { name: user.name, email: user.email, shopName: user.shopName, phone: user.phone || '', drugLicence: user.drugLicence || '', approved: Boolean(user.approved), hasPassword: Boolean(password) },
            canSeeTrade: canSeeTrade(user),
            admin: isAdmin(user),
        });
    } catch (err) {
        console.error('[api/me]', err?.message || err);
        return res.status(500).json({ error: 'Account check failed' });
    }
}
