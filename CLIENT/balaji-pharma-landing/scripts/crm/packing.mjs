// Turns the CRM's pack codes into readable text.
// The CRM export drops the "*" separator: "1*10" arrives as "110", "1*100ML" as "1100ML", "*10" as "10".

const UNITS = [
    [/^(ML|MLS)$/, 'ml'],
    [/^(GM|GMS|G|GRAM|GRAMS)$/, 'g'],
    [/^MG$/, 'mg'],
    [/^(KG|KGS)$/, 'kg'],
    [/^(L|LT|LTR|LTRS|LITRE)$/, 'L'],
    [/^(TAB|TABS|TABLET|TABLETS)$/, 'tab'],
    [/^(CAP|CAPS|CAPSULE|CAPSULES)$/, 'cap'],
    [/^(VIAL|VIALS)$/, 'vial'],
    [/^(AMP|AMPS|AMPULE|AMPOULE|AMPOULES)$/, 'amp'],
    [/^(INJ|INJECTION)$/, 'inj'],
    [/^(SACHET|SACHETS|SACH)$/, 'sachet'],
    [/^(TUBE|TUBES)$/, 'tube'],
    [/^(BOTT|BOTTLE|BOTTLES|BTL)$/, 'bottle'],
    [/^(STRIP|STRIPS|STP)$/, 'strip'],
    [/^(KIT|KITS)$/, 'kit'],
    [/^(PCS|PC|NOS|NO)$/, 'pcs'],
];

const unitWord = (u) => {
    for (const [re, word] of UNITS) if (re.test(u)) return word;
    return u.toLowerCase();
};

/** "100ML" -> "100 ml", "10" -> "10", "VIAL" -> "vial", "10 TAB" -> "10 tab" */
const quantity = (s) => {
    s = s.replace(/(\d)\s*'?S$/, '$1'); // "10'S" / "10S" = ten pieces
    const m = s.match(/^(\d+(?:\.\d+)?)\s*([A-Z]+)?$/);
    if (m) return m[2] ? `${m[1]} ${unitWord(m[2])}` : m[1];
    if (/^[A-Z]+$/.test(s)) return unitWord(s);
    return null;
};

/** Readable pack text; returns the original (trimmed) when the pattern is not recognised. */
export function normalisePack(raw) {
    const original = String(raw ?? '').trim();
    const s = original.toUpperCase().replace(/\s+/g, ' ');
    if (!s || s === '0') return '';

    // Explicit separator: "1*10", "1X10", "1 X 10", "1/10", "1 *10", "1 10", "1 100ML", "*10"
    const sep = s.match(/^(\d+)?\s*(?:\*+|X|\/)\s*(.+)$/) || s.match(/^(\d+) (\d.*)$/);
    if (sep) {
        const right = quantity(sep[2].trim().replace(/^[*X/]+\s*/, ''));
        if (right) return sep[1] ? `${sep[1]} × ${right}` : right;
    }

    // Compact code with the separator lost: leading "1" + a quantity not starting with 0 ("110", "1100ML", "11")
    // Two-digit codes ending in 0 or 5 are counts ("10" was "*10", "15ML" was "*15ML");
    // other two-digit codes are "1 x n" ("11" was "1*1", "12ML" was "1*2ML", "16" was "1*6").
    const compact = s.replace(/(\d)\s*'?S$/, '$1').match(/^1([1-9]\d*(?:\s*[A-Z]+)?)$/);
    if (compact) {
        const digits = s.replace(/\s*'?[A-Z]+$/, '');
        const twoDigitCount = digits.length === 2 && /[05]$/.test(digits);
        if (!twoDigitCount) {
            const right = quantity(compact[1].trim());
            if (right) return `1 × ${right}`;
        }
    }

    const q = quantity(s);
    if (q) return q;
    return original;
}
