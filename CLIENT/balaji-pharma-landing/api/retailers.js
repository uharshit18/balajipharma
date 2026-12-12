import { db, currentUser, isAdmin, readJson } from './_auth.js';

// Admin only (emails in ADMIN_EMAILS): list retailer accounts, approve or revoke them.
//   GET  /api/retailers                          -> { retailers: [...] }
//   POST /api/retailers  { id, approved: bool }  -> { ok: true }
export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        const user = await currentUser(req);
        if (!user) return res.status(401).json({ error: 'Login required' });
        if (!isAdmin(user)) return res.status(403).json({ error: 'Admins only' });

        if (req.method === 'GET') {
            const rows = await db
                .selectFrom('user')
                .select(['id', 'name', 'email', 'shopName', 'drugLicence', 'phone', 'approved', 'createdAt'])
                .orderBy('approved', 'asc')
                .orderBy('createdAt', 'desc')
                .execute();
            return res.status(200).json({ retailers: rows.map((r) => ({ ...r, approved: Boolean(r.approved) })) });
        }

        if (req.method === 'POST') {
            const { id, approved } = await readJson(req);
            if (typeof id !== 'string' || typeof approved !== 'boolean') return res.status(400).json({ error: 'id and approved are required' });
            await db.updateTable('user').set({ approved: approved ? 1 : 0, updatedAt: new Date().toISOString() }).where('id', '=', id).execute();
            // Revoking: end the retailer's sessions so the change applies at once.
            if (!approved) await db.deleteFrom('session').where('userId', '=', id).execute();
            return res.status(200).json({ ok: true });
        }

        res.setHeader('Allow', 'GET, POST');
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (err) {
        console.error('[api/retailers]', err?.message || err);
        return res.status(500).json({ error: 'Request failed' });
    }
}
