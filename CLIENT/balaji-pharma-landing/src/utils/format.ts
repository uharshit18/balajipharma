// Indian rupee amounts with two decimals ("₹137.50", "₹1,250.00"). Same output at build time and in the browser.
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formatted price, or null when the value is missing or zero. */
export const formatINR = (value: string | number | null | undefined): string | null => {
    const n = Number(value);
    return value !== '' && value != null && Number.isFinite(n) && n > 0 ? inr.format(n) : null;
};
