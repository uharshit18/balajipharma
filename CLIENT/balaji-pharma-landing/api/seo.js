import { db, currentUser, isAdmin } from './_auth.js';

// Admin only: everything /admin/seo shows, as stored by api/seo-sync.js.
export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        let user = await currentUser(req, res);
        if (!user) return res.status(401).json({ error: 'Login required' });
        if (!isAdmin(user)) user = await currentUser(req, res, true);
        if (!isAdmin(user)) return res.status(403).json({ error: 'Admins only' });

        const [days, latest, history, notIndexed, events, state] = await Promise.all([
            db.selectFrom('seo_daily').selectAll().orderBy('date').execute(),
            db.selectFrom('seo_snapshot').selectAll().orderBy('date', 'desc').limit(1).executeTakeFirst(),
            db.selectFrom('seo_snapshot').select(['date', 'indexed', 'total']).where('indexed', 'is not', null).orderBy('date').execute(),
            db.selectFrom('seo_pages').select(['path', 'state', 'crawledAt']).where('indexed', '=', 0).orderBy('path').execute(),
            db.selectFrom('seo_log').select(['date', 'text']).orderBy('id', 'desc').limit(500).execute(),
            db.selectFrom('seo_state').select('error').executeTakeFirst(),
        ]);
        return res.status(200).json({
            days,
            latest: latest ? { date: latest.date, ...JSON.parse(latest.body) } : null,
            history,
            notIndexed,
            events,
            error: state?.error || '',
            account: process.env.GOOGLE_CLIENT_EMAIL || '',
        });
    } catch (err) {
        console.error('[api/seo]', err?.message || err);
        return res.status(500).json({ error: 'Request failed' });
    }
}
