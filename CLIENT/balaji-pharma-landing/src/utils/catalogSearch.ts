import MiniSearch from 'minisearch';
import options from '../config/searchIndex.json';
import type { SearchProduct } from '../types';

// Typo-tolerant search over brands, products and compositions (MiniSearch).
// Nothing loads until the first search box focus: then /data/search-docs.json (~100 KB gzipped)
// is fetched and the index is built in small chunks so the page stays responsive.

interface SearchDocsFile {
    brandCount: number;
    /** [slug, name]: brands first (with a page), then companies without a page (slug "") */
    groups: [string, string][];
    /** [groupIndex, name, pack, mrp, composition, code] */
    products: [number, string, string, number, string, string][];
}
interface Doc {
    id: number;
    n: string;
    b: string;
    c: string;
}

export interface BrandHit {
    slug: string;
    name: string;
}
export interface CatalogResults {
    brands: BrandHit[];
    products: SearchProduct[];
}

let ready: Promise<{ mini: MiniSearch<Doc>; data: SearchDocsFile }> | null = null;

/** Start loading the search index (call on first focus). Safe to call many times. */
export function loadSearchIndex() {
    if (!ready) {
        ready = (async () => {
            const res = await fetch('/data/search-docs.json');
            if (!res.ok) throw new Error(`search documents returned ${res.status}`);
            const data: SearchDocsFile = await res.json();
            const mini = new MiniSearch<Doc>({
                idField: options.idField,
                fields: options.fields,
                searchOptions: { boost: { n: 3, b: 2, c: 1 }, prefix: true, fuzzy: 0.2 },
            });
            const docs: Doc[] = data.products.map(([g, name, , , composition], id) => ({ id, n: name, b: data.groups[g][1], c: composition }));
            // Brand documents get ids after the products.
            for (let g = 0; g < data.brandCount; g++) docs.push({ id: data.products.length + g, n: data.groups[g][1], b: data.groups[g][1], c: '' });
            await mini.addAllAsync(docs, { chunkSize: 400 });
            return { mini, data };
        })().catch((err) => {
            ready = null; // allow a retry on the next focus
            throw err;
        });
    }
    return ready;
}

/** Search brands + products. Multi-word queries must match every word; falls back to any word. */
export async function searchCatalog(query: string, limit = 60): Promise<CatalogResults> {
    const { mini, data } = await loadSearchIndex();
    let hits = mini.search(query, { combineWith: 'AND' });
    if (!hits.length) hits = mini.search(query);
    const brands: BrandHit[] = [];
    const products: SearchProduct[] = [];
    for (const hit of hits) {
        const id = hit.id as number;
        if (id >= data.products.length) {
            const [slug, name] = data.groups[id - data.products.length];
            if (brands.length < 20) brands.push({ slug, name });
        } else if (products.length < limit) {
            const [g, name, pack, mrp, composition, code] = data.products[id];
            const [slug, brand] = data.groups[g];
            products.push({
                productName: name,
                packing: pack,
                mrp: mrp ? String(mrp) : '',
                composition,
                productCode: code,
                saleRate: '',
                division: brand,
                brandName: brand,
                brandSlug: slug,
            });
        }
    }
    return { brands, products };
}
