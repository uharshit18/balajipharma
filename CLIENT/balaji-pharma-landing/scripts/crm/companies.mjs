// Puts every product of a mixed billing group on the page of the company that really makes it.
// Rules: product-companies.json. Used by the site build (scripts/build-data-files.mjs) and the stock service
// (api/stock.js), so it holds on every update, whatever group billing files a product under.
import fs from 'node:fs';
import path from 'node:path';

const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const upper = (s) => String(s).toUpperCase().trim();
const squash = (s) => upper(s).replace(/[^A-Z0-9]/g, '');
const firstWord = (s) => (upper(s).match(/^[A-Z]{4,}(?![A-Z0-9])/) || [''])[0];
/** Old lists end some names in a pack count: "BIOGARACIN 80 INJ. 1X" is "BIOGARACIN 80 INJ." */
const plainName = (s) => squash(String(s).replace(/\s1\s?[X*]$/i, ''));
/** "R-CINEX" matches "R CINEX KID TAB" and "R-CINEX-600MG", not "R-CINEXA". */
const pattern = (brand) => new RegExp(`^${upper(brand).split(/[^A-Z0-9]+/).join('[^A-Z0-9]*')}(?![A-Z])`);

/** Returns (product, namesOnly) => slug of the maker's page, or '' when it is not known for sure. */
function makerFinder(lists, rules) {
    const named = Object.entries(rules.products)
        .flatMap(([slug, brands]) => brands.map((b) => ({ slug, size: b.length, re: pattern(b) })))
        .sort((a, b) => b.size - a.size);
    const notSure = rules.notSure.map(pattern);
    const notBrandNames = new Set(rules.notBrandNames); // ordinary words and ingredients that can start a name
    const pagesOf = new Map(); // first word -> [page of each product that starts with it]
    for (const b of lists) {
        if (rules.mixedLists[b.slug]) continue;
        for (const p of b.products) {
            const w = firstWord(p.name);
            if (w && !notBrandNames.has(w)) pagesOf.set(w, [...(pagesOf.get(w) || []), b.slug]);
        }
    }
    return ({ name, code }, namesOnly) => {
        const n = upper(name);
        if (notSure.some((re) => re.test(n))) return '';
        const hit = named.find(({ re }) => re.test(n));
        if (hit) return hit.slug;
        if (namesOnly) return '';
        // Not when the code only repeats the product's own first letters (CAN3 = CANESTEN).
        const start = (upper(code).match(/^[A-Z]+(?=\d)/) || [''])[0];
        if (rules.billingCodes[start] && !n.startsWith(start)) return rules.billingCodes[start];
        const pages = pagesOf.get(firstWord(name)) || [];
        return pages.length > 1 && new Set(pages).size === 1 ? pages[0] : '';
    };
}

/**
 * @param allLists  brand lists (data/brands/*.json)
 * @param rules     product-companies.json
 * @returns lists: the brand lists as the site shows them (an old or new list filled from a mixed group has
 *          fromMixed: true); unplaced: Common products whose company is not known; placed: [{ name, from, to }]
 */
export function placeProducts(allLists, rules) {
    const makerOf = makerFinder(allLists, rules);
    const lists = new Map(allLists.map((b) => [b.slug, { ...b, products: [...b.products] }]));
    const unplaced = [], placed = [], moved = new Set();
    for (const [from, { page }] of Object.entries(rules.mixedLists)) {
        const mixed = lists.get(from);
        if (!mixed) continue;
        const stay = [];
        for (const p of mixed.products) {
            let to = makerOf(p, page);
            if (to && !lists.has(to) && !rules.newCompanies[to]) {
                // Never stops a daily billing update; npm run test:crm fails on it.
                console.warn(`product-companies.json: no page "${to}" for ${p.name}`);
                to = '';
            }
            if (!to || to === from) {
                (page ? stay : unplaced).push(p);
                continue;
            }
            if (!lists.has(to)) {
                const name = rules.newCompanies[to];
                lists.set(to, { slug: to, name, sheetName: name, aliases: [], products: [], legacy: true });
            }
            const maker = lists.get(to);
            if (maker.legacy) Object.assign(maker, { legacy: undefined, updatedAt: mixed.updatedAt, fromMixed: true });
            // An old row gives way to the same product from billing.
            const old = (q) => !moved.has(q) && (maker.fromMixed || !q.code);
            maker.products = maker.products.filter((q) => !(old(q) && ((q.code && q.code === p.code) || plainName(q.name) === plainName(p.name))));
            maker.products.push(p);
            moved.add(p);
            placed.push({ name: p.name, from, to });
        }
        if (page) mixed.products = stay;
        else lists.delete(from);
    }
    for (const b of lists.values()) {
        // The old rows of a list that left billing have no live stock: "ask for availability", not "out of stock".
        if (b.fromMixed) b.products = b.products.map((p) => (moved.has(p) ? p : { ...p, code: '' }));
        b.products.sort((x, y) => x.name.localeCompare(y.name) || x.code.localeCompare(y.code));
    }
    return { lists: [...lists.values()].sort((a, b) => a.slug.localeCompare(b.slug)), unplaced, placed };
}

/** The brand lists as billing has them. */
export const readLists = (app) => {
    const dir = path.join(app, 'data', 'brands');
    return fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort().map((f) => read(path.join(dir, f)));
};

/** The brand lists of the app folder, with every product on its maker's page. */
export const loadBrandLists = (app, lists = readLists(app)) => placeProducts(lists, read(path.join(app, 'product-companies.json')));
