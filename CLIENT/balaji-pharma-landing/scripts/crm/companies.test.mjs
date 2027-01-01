import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBrandLists, placeProducts } from './companies.mjs';

const p = (code, name) => ({ code, name, pack: '1 × 10', mrp: 10, composition: '' });
const list = (slug, products, extra = {}) => ({ slug: `${slug}-price-list`, name: slug, sheetName: slug, aliases: [], updatedAt: 'T0', products, ...extra });
const rules = {
    mixedLists: { 'common-price-list': { page: false }, 'beta-price-list': { page: true } },
    billingCodes: { ALP: 'alpha-price-list', CAN: 'alpha-price-list' },
    newCompanies: { 'gamma-price-list': 'Gamma & Sons' },
    products: { 'old-price-list': ['MONTAIR', 'R-CINEX'], 'gamma-price-list': ['ECOSPRIN'] },
    notSure: ['MONTAIR-OZ'],
    notBrandNames: ['PARACETAMOL'],
};
/** Where each product of a Common list ends up: { name: page slug }, '' = no company. */
const place = (common, others = []) => {
    const r = placeProducts([list('common', common), list('alpha', []), list('old', [], { legacy: true }), ...others], rules);
    const at = Object.fromEntries(r.lists.flatMap((b) => b.products.map((x) => [x.name, b.slug.replace('-price-list', '')])));
    return { ...r, at: (name) => at[name] || '' };
};

test('a listed brand goes to its company in every strength, pack and form, also when billing adds a new one', () => {
    const names = ['MONTAIR LC TAB', 'MONTAIR-10', 'Montair FX 20MG', 'R CINEX KID TAB', 'R-CINEX-600MG CAP'];
    const r = place(names.map((n, i) => p(`CNM${i}`, n)));
    for (const n of names) assert.equal(r.at(n), 'old', n);
    assert.equal(place([p('CNM1', 'MONTAIRON TAB')]).at('MONTAIRON TAB'), '', 'another name that only starts the same');
});

test('the billing code decides when the name is not listed, unless it only repeats the name', () => {
    const r = place([p('ALP045', 'ZETORIN TAB'), p('CAN3', 'CANESTEN CREAM')]);
    assert.equal(r.at('ZETORIN TAB'), 'alpha');
    assert.equal(r.at('CANESTEN CREAM'), '');
});

test('a brand that only one other company lists goes there; ingredients and single finds do not count', () => {
    const delta = list('delta', [p('D1', 'ASCORIL LS'), p('D2', 'ASCORIL D'), p('D3', 'PARACETAMOL 500'), p('D4', 'PARACETAMOL 650'), p('D5', 'SINGLEX TAB')]);
    const r = place([p('C1', 'ASCORIL PLUS'), p('C2', 'PARACETAMOL DROPS'), p('C3', 'SINGLEX SYP')], [delta]);
    assert.equal(r.at('ASCORIL PLUS'), 'delta');
    assert.equal(r.at('PARACETAMOL DROPS'), '');
    assert.equal(r.at('SINGLEX SYP'), '');
});

test('nothing is guessed: unknown and doubtful products are reported, and the Common page is gone', () => {
    const r = place([p('C1', 'KARLOP TAB'), p('C2', 'MONTAIR-OZ TAB')]);
    assert.deepEqual(r.unplaced.map((x) => x.name), ['KARLOP TAB', 'MONTAIR-OZ TAB']);
    assert.ok(!r.lists.some((b) => b.slug === 'common-price-list'));
});

test("a real company's page keeps its own products and loses only the ones listed under another company", () => {
    const r = place([], [list('beta', [p('B1', 'BETACIN TAB'), p('ALP9', 'BETAFIL TAB'), p('B2', 'MONTAIR SYP')])]);
    assert.equal(r.at('BETACIN TAB'), 'beta');
    assert.equal(r.at('BETAFIL TAB'), 'beta');
    assert.equal(r.at('MONTAIR SYP'), 'old');
});

test('a company without a page gets one; an old list becomes current and its old rows lose their code', () => {
    const r = placeProducts([list('common', [p('C1', 'ECOSPRIN 75'), p('C2', 'MONTAIR LC TAB'), p('C3', 'R-CINEX KID')], { updatedAt: 'T9' }), list('old', [p('', 'MONTAIR-LC TAB 1X'), p('C3', 'R CINEX KID TAB'), p('X7', 'MONTAIR SYP')], { legacy: true })], rules);
    const [gamma, old] = r.lists;
    assert.deepEqual([gamma.slug, gamma.name, gamma.updatedAt, gamma.legacy], ['gamma-price-list', 'Gamma & Sons', 'T9', undefined]);
    assert.equal(old.legacy, undefined);
    assert.deepEqual(old.products.map((x) => [x.code, x.name]), [['C2', 'MONTAIR LC TAB'], ['', 'MONTAIR SYP'], ['C3', 'R-CINEX KID']], 'the same product is listed once');
});

test('a page that no longer exists never stops a billing update: the product counts as unknown', (t) => {
    t.mock.method(console, 'warn', () => {});
    const r = placeProducts([list('common', [p('C1', 'ECOSPRIN 75')])], { ...rules, newCompanies: {} });
    assert.deepEqual(r.unplaced.map((x) => x.name), ['ECOSPRIN 75']);
});

test('the real lists: every page in product-companies.json exists and no billing product is on two pages', () => {
    const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    const { lists, placed } = loadBrandLists(app);
    const real = JSON.parse(fs.readFileSync(path.join(app, 'product-companies.json'), 'utf8'));
    const pages = new Set([...lists.map((b) => b.slug), ...Object.keys(real.newCompanies)]);
    assert.deepEqual([...Object.keys(real.products), ...Object.values(real.billingCodes)].filter((slug) => !pages.has(slug)), []);
    assert.ok(!lists.some((b) => b.slug === 'coman-price-list'));
    assert.ok(placed.length > 300);
    // Old lists (no longer in billing) may repeat another page's product.
    const codes = lists.filter((b) => !b.legacy).flatMap((b) => b.products.map((x) => x.code)).filter(Boolean);
    assert.deepEqual(codes.filter((c, i) => codes.indexOf(c) !== i), []);
});
