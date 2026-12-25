import type { SearchProduct } from '../types';
import { fetchJson } from './load';

// Trade rate + stock from /api/stock (the private CRM feed). Chunk 6 will require login for it.
// { syncedAt, items: { [productCode]: [stock, rate | null] } }
export interface StockFeed {
    syncedAt: string | null;
    items: Record<string, [number, number | null]>;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const requests = new Map<string, Promise<StockFeed>>();

/** One brand's slice (small), or the whole feed for search results. Cached per page view. */
export function loadStock(brandSlug?: string): Promise<StockFeed> {
    const key = brandSlug || '*';
    let request = requests.get(key);
    if (!request) {
        request = fetchJson<StockFeed>(`${API_BASE_URL}/api/stock${brandSlug ? `?brand=${encodeURIComponent(brandSlug)}` : ''}`, 15_000)
            .then((feed) => {
                if (!feed) throw new Error('stock feed not found');
                return feed;
            })
            .catch((err) => {
                requests.delete(key); // allow a retry later
                throw err;
            });
        requests.set(key, request);
    }
    return request;
}

/** Copies stock + trade rate onto products (by CRM product code). */
export function applyStock(products: SearchProduct[], feed: StockFeed): SearchProduct[] {
    return products.map((p) => {
        const item = p.productCode ? feed.items[p.productCode] : undefined;
        return { ...p, stock: item ? String(item[0]) : undefined, saleRate: item && item[1] ? String(item[1]) : '' };
    });
}
