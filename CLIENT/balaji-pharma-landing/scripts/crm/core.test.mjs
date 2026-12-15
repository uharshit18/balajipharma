import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog } from './core.mjs';

const config = {
    columns: { code: 'ProductCode', name: 'ProductName', pack: 'Packing', mrp: 'MRP', netRate: 'PTR', companyCode: 'CompanyCode', companyName: 'CompanyName', composition: 'Contents', locked: 'Locked', stockCode: 'ProductCode', stockQty: 'TotalStock' },
    excludeCompanies: ['OLD'],
    brands: {
        'alpha-price-list': { name: 'Alpha', sheetName: 'ALPHA', companies: ['A1', 'A2'] },
        'beta-price-list': { name: 'Beta', sheetName: 'BETA', companies: ['B1'] },
        'legacy-price-list': { name: 'Legacy', sheetName: 'LEGACY', companies: [] },
    },
};
const row = (code, company, mrp = '0', ptr = '0', extra = {}) => ({ ProductCode: code, ProductName: `PRODUCT ${code}`, Packing: '110', MRP: mrp, PTR: ptr, CompanyCode: company, CompanyName: company, Contents: '', Locked: '0', ...extra });
const products = [
    row('A001', 'A1', '50', '40'), // active, division 1 of Alpha
    row('A002', 'A2', '30', '20'), // active, division 2 of Alpha
    row('A003', 'A1'), //             dormant
    row('B001', 'B1', '10', '8'),
    row('N001', 'NEW', '12', '9'), // active, company without a brand page
    row('N002', 'NEW'), //            dormant, company without a brand page
    row('X001', 'OLD', '5', '4'), //  excluded company
];
const stock = [{ ProductCode: 'A001', TotalStock: '7' }];
const run = (rows, previous, now) => buildCatalog({ config, productsRows: rows, stockRows: stock, previous, now, syncedAt: 'T0' });

test('divisions merge into one brand; dormant, excluded and unreviewed products stay off', () => {
    const r = run(products, null, 'T1');
    assert.deepEqual(r.files['alpha-price-list.json'].products.map((p) => p.code), ['A001', 'A002']);
    assert.equal(r.files['alpha-price-list.json'].products[0].pack, '1 × 10');
    const published = JSON.stringify(Object.entries(r.files).filter(([n]) => n.endsWith('.json')));
    for (const code of ['X001', 'N001', 'N002']) assert.ok(!published.includes(code), `${code} is not published`);
    assert.ok(!('N001' in r.privateData.items) && !('X001' in r.privateData.items), 'hidden companies stay out of the private feed');
    assert.ok(!('_unassigned.json' in r.files));
    assert.ok(!('legacy-price-list.json' in r.files), 'legacy brands are never rewritten');
});

test('every company is sorted into allowed / not allowed / waiting, and the log lists all three', () => {
    const r = run(products, null, 'T1');
    assert.deepEqual(r.review.allowed.map((c) => [c.code, c.slug, c.listed]), [['A1', 'alpha-price-list', 1], ['A2', 'alpha-price-list', 1], ['B1', 'beta-price-list', 1]]);
    assert.deepEqual(r.review.blocked.map((c) => [c.code, c.active]), [['OLD', 1]]);
    assert.deepEqual(r.review.pending.map((c) => [c.code, c.total, c.active]), [['NEW', 2, 1]]);
    const log = r.files['_import-log.md'];
    assert.match(log, /\| NEW \| NEW \| 2 \| 1 \|/);
    assert.match(log, /\| OLD \| OLD \| 1 \| 1 \|/);
    assert.match(log, /\| Alpha \| A2 \| A2 \| 1 \| 1 \|/);
    assert.equal(run(products, r.manifest, 'T2').files['_import-log.md'], undefined, 'unchanged log is not rewritten');
});

test('a new division is suggested for the brand whose name it starts with, but stays hidden', () => {
    const rows = [...products, row('A900', 'ALPHA-NEW', '10', '8', { CompanyName: 'ALPHA NEWDIV' })];
    const r = run(rows, null, 'T1');
    const p = r.review.pending.find((c) => c.code === 'ALPHA-NEW');
    assert.equal(p.suggest, 'Alpha');
    assert.ok(!JSON.stringify(r.files['alpha-price-list.json']).includes('A900'));
});

test('productBrand places one product on another brand page than its division', () => {
    const r = run(products, null, 'T1');
    const moved = buildCatalog({ config: { ...config, productBrand: { A002: 'beta-price-list' } }, productsRows: products, stockRows: stock, previous: null, now: 'T1', syncedAt: 'T0' });
    assert.deepEqual(r.files['beta-price-list.json'].products.map((p) => p.code), ['B001']);
    assert.deepEqual(moved.files['beta-price-list.json'].products.map((p) => p.code), ['A002', 'B001']);
    assert.deepEqual(moved.files['alpha-price-list.json'].products.map((p) => p.code), ['A001']);
});

test('the sheet keeps its products listed: dormant coded ones, and uncoded rows by name', () => {
    const sheet = { 'alpha-price-list': { codes: ['A003'], items: [['OLD ITEM', '1 × 10'], ['product a001', '']] } };
    const r = buildCatalog({ config, productsRows: products, stockRows: stock, previous: null, now: 'T1', syncedAt: 'T0', sheet });
    const listed = r.files['alpha-price-list.json'].products;
    assert.deepEqual(listed.map((p) => p.code), ['', 'A001', 'A002', 'A003'], 'dormant A003 listed; uncoded row added; name already in CRM skipped');
    assert.deepEqual(listed[0], { code: '', name: 'OLD ITEM', pack: '1 × 10', mrp: null, composition: '' });
    assert.ok(!r.manifest.brands['alpha-price-list'].codes.includes(''));
});

test('the old searchable-without-a-page file is removed once', () => {
    const r = run(products, { brands: {}, unassigned: { count: 1, hash: 'x', updatedAt: 'T0' } }, 'T1');
    assert.equal(r.files['_unassigned.json'], null);
    assert.ok(!('unassigned' in r.manifest));
});

test('public files carry no trade rate or stock; the private feed does', () => {
    const r = run(products, null, 'T1');
    assert.ok(!JSON.stringify(r.files).includes('"rate"') && !JSON.stringify(r.files).includes('PTR'));
    assert.deepEqual(r.privateData.items.A001, [7, 40]);
    assert.ok(!('A003' in r.privateData.items), 'no rate and no stock -> not in the feed');
});

test('a second import with the same data changes nothing', () => {
    const first = run(products, null, 'T1');
    const second = run(products, first.manifest, 'T2');
    assert.deepEqual(second.changed, []);
    assert.deepEqual(Object.keys(second.files), []);
});

test('editing one MRP changes exactly that brand and stamps its time', () => {
    const first = run(products, null, 'T1');
    const edited = products.map((p) => (p.ProductCode === 'B001' ? { ...p, MRP: '11' } : p));
    const second = run(edited, first.manifest, 'T2');
    assert.deepEqual(second.changed, ['beta-price-list']);
    assert.equal(second.files['beta-price-list.json'].updatedAt, 'T2');
    assert.equal(second.manifest.brands['alpha-price-list'].updatedAt, 'T1');
});

test('editing only a trade rate changes the private feed, not the public files', () => {
    const first = run(products, null, 'T1');
    const edited = products.map((p) => (p.ProductCode === 'A002' ? { ...p, PTR: '21' } : p));
    const second = run(edited, first.manifest, 'T2');
    assert.deepEqual(second.changed, []);
    assert.notEqual(second.privateHash, first.privateHash);
    assert.deepEqual(second.privateData.items.A002, [0, 21]);
});

test('a listed product stays listed when it goes dormant; a dormant one joins when it becomes active', () => {
    const first = run(products, null, 'T1');
    const dormantA001 = products.map((p) => (p.ProductCode === 'A001' ? { ...p, MRP: '0', PTR: '0' } : p));
    const second = buildCatalog({ config, productsRows: dormantA001, stockRows: [], previous: first.manifest, now: 'T2', syncedAt: 'T0' });
    assert.ok(second.manifest.brands['alpha-price-list'].codes.includes('A001'));
    const activeA003 = products.map((p) => (p.ProductCode === 'A003' ? { ...p, MRP: '15' } : p));
    const third = run(activeA003, first.manifest, 'T3');
    assert.ok(third.manifest.brands['alpha-price-list'].codes.includes('A003'));
});
