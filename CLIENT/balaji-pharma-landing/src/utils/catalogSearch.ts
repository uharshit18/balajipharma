import MiniSearch, { Query } from 'minisearch';
import options from '../config/searchIndex.json';
import FORMS from '../config/medicineForms.json';
import type { SearchProduct } from '../types';
import { fetchJson } from './load';

// Typo-tolerant search over brands and products (MiniSearch).
// Nothing loads until the first search box focus: then /data/search-docs.json (~100 KB gzipped)
// is fetched and the index is built in small chunks so the page stays responsive.

interface SearchDocsFile {
    brandCount: number;
    /** [slug, name]: brands first (with a page), then companies without a page (slug "") */
    groups: [string, string][];
    /** [groupIndex, name, pack, mrp, code] */
    products: [number, string, string, number, string][];
}
interface Doc {
    id: number;
    n: string;
    b: string;
}

export interface BrandHit {
    slug: string;
    name: string;
}
export interface CatalogResults {
    brands: BrandHit[];
    products: SearchProduct[];
    /** All matching products; `products` holds the first `limit` of them */
    total: number;
}

let ready: Promise<{ mini: MiniSearch<Doc>; data: SearchDocsFile }> | null = null;

/** Start loading the search index (call on first focus). Safe to call many times. */
export function loadSearchIndex() {
    if (!ready) {
        ready = (async () => {
            const data = await fetchJson<SearchDocsFile>('/data/search-docs.json', 30_000);
            if (!data) throw new Error('search documents not found');
            const mini = new MiniSearch<Doc>({
                idField: options.idField,
                fields: options.fields,
                searchOptions: { boost: { n: 3, b: 2 }, prefix: true, fuzzy: 0.2 },
            });
            const docs: Doc[] = data.products.map(([g, name], id) => ({ id, n: name, b: data.groups[g][1] }));
            // Brand documents get ids after the products.
            for (let g = 0; g < data.brandCount; g++) docs.push({ id: data.products.length + g, n: data.groups[g][1], b: data.groups[g][1] });
            await mini.addAllAsync(docs, { chunkSize: 400 });
            return { mini, data };
        })().catch((err) => {
            ready = null; // allow a retry on the next focus
            throw err;
        });
    }
    return ready;
}

const toProduct = (data: SearchDocsFile, id: number): SearchProduct => {
    const [g, name, pack, mrp, code] = data.products[id];
    const [slug, brand] = data.groups[g];
    return {
        productName: name,
        packing: pack,
        mrp: mrp ? String(mrp) : '',
        productCode: code,
        saleRate: '',
        division: brand,
        brandName: brand,
        brandSlug: slug,
    };
};

// The billing software shortens types in names ("SYP", "TAB", "INJ"): a search for either spelling finds both.
const SAME = [['tablet', 'tablets', 'tab', 'tabs'], ['capsule', 'capsules', 'cap', 'caps'], ['syrup', 'syrups', 'syp'], ['suspension', 'susp'], ['injection', 'injections', 'inj'], ['ointment', 'oint'], ['drop', 'drops']];
const withShortForms = (query: string, combineWith: 'AND' | 'OR'): Query => ({
    combineWith,
    queries: query.split(/[\s\p{P}]+/u).filter(Boolean).map((word) => { // same word breaks as MiniSearch: a lone "-" is not a word
        const same = SAME.find((words) => words.includes(word.toLowerCase()));
        return same ? { combineWith: 'OR', queries: [word, { queries: same, prefix: false, fuzzy: false }] } : word;
    }),
});

/** Every medicine of one type (config/medicineForms.json): priced ones first, then by name. */
export async function browseType(key: string, limit = 60): Promise<CatalogResults> {
    const { data } = await loadSearchIndex();
    const words = FORMS.find((f) => f.key === key)?.words || [];
    const ids = data.products.flatMap(([, name], id) => (name.toLowerCase().split(/[^a-z]+/).some((w) => words.includes(w)) ? [id] : []));
    ids.sort((a, b) => Number(!data.products[a][3]) - Number(!data.products[b][3]) || data.products[a][1].localeCompare(data.products[b][1]));
    return { brands: [], products: ids.slice(0, limit).map((id) => toProduct(data, id)), total: ids.length };
}

/** Search brands + products. Multi-word queries must match every word; falls back to any word. */
export async function searchCatalog(query: string, limit = 60): Promise<CatalogResults> {
    const { mini, data } = await loadSearchIndex();
    let hits = mini.search(withShortForms(query, 'AND'));
    if (!hits.length) hits = mini.search(withShortForms(query, 'OR'));
    const brands: BrandHit[] = [];
    const products: SearchProduct[] = [];
    let total = 0;
    for (const hit of hits) {
        const id = hit.id as number;
        if (id >= data.products.length) {
            const [slug, name] = data.groups[id - data.products.length];
            if (brands.length < 20) brands.push({ slug, name });
        } else if (++total <= limit) {
            products.push(toProduct(data, id));
        }
    }
    return { brands, products, total };
}
