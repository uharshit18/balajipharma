import test from 'node:test';
import assert from 'node:assert/strict';
import { normalisePack } from './packing.mjs';

// Cases taken from the CRM export, checked against the original packing in the old Google Sheet.
const cases = {
    '110': '1 × 10', // was 1*10
    '1 10': '1 × 10',
    '1X10': '1 × 10',
    '1*10': '1 × 10',
    '10': '10', // was *10
    '115': '1 × 15',
    '1100ML': '1 × 100 ml', // was 1*100ML
    '130ML': '1 × 30 ml',
    '1200ML': '1 × 200 ml',
    '110ML': '1 × 10 ml',
    '11': '1 × 1',
    '16': '1 × 6',
    '12ML': '1 × 2 ml',
    '15': '15', // was *15
    '15ML': '15 ml',
    '100ML': '100 ml',
    '10 TAB': '10 tab',
    '1 VIAL': '1 vial',
    'VIAL': 'vial',
    "1*10'S": '1 × 10',
    '110S': '1 × 10',
    '30GM': '30 g',
    '': '',
    '0': '',
};

for (const [input, expected] of Object.entries(cases)) {
    test(`pack ${JSON.stringify(input)} -> ${JSON.stringify(expected)}`, () => assert.equal(normalisePack(input), expected));
}
