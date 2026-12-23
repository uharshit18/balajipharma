import fs from 'node:fs';

// The shop's live Google rating for the homepage bar: { rating, count, url }.
// Env var GOOGLE_PLACES_API_KEY (Google Cloud, "Places API (New)"). Without it, or if Google does not answer,
// this returns 503 and the page keeps the figures from site.config.json.
// Not cached: Google's terms do not allow storing ratings.
const { googlePlaceId } = JSON.parse(fs.readFileSync(new URL('../site.config.json', import.meta.url), 'utf8')).claims;

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const key = process.env.GOOGLE_PLACES_API_KEY;
    if (!key) return res.status(503).json({ error: 'Not configured' });
    try {
        const r = await fetch(`https://places.googleapis.com/v1/places/${googlePlaceId}`, {
            headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri' },
            signal: AbortSignal.timeout(5000),
        });
        const place = await r.json();
        if (!r.ok || !place.rating) throw new Error(place.error?.message || `Google answered ${r.status}`);
        return res.status(200).json({ rating: place.rating, count: place.userRatingCount, url: place.googleMapsUri });
    } catch (err) {
        console.error('[api/google-rating]', err?.message || err);
        return res.status(503).json({ error: 'Rating unavailable' });
    }
}
