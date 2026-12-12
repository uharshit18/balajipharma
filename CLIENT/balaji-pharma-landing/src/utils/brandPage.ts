import logoMap from '../data/logoMap.json';
import type { SearchBrand, SearchProduct } from './searchService';

// How a brand price-list page finds its products, name and SEO text from its URL slug.
// Used by the page in the browser and by the pre-renderer at build time, so both agree.

export interface BrandView {
    brandName: string;
    products: SearchProduct[];
    seoDescription: string;
    seoKeywords: string;
    /** Set when the brand exists but has no products yet */
    error?: string;
    /** When this brand's catalogue data last changed (ISO) */
    updatedAt?: string;
    /** Brand no longer in the CRM: last-known product names, no prices */
    legacy?: boolean;
}

export interface BrandLookup {
    bySlug: (slug: string) => SearchProduct[];
    byCompany: (companyName: string) => SearchProduct[];
    brands: SearchBrand[];
}

/** Lookup over plain arrays (build time), matching searchService's own rules. */
export const lookupFromArrays = (products: SearchProduct[], brands: SearchBrand[]): BrandLookup => ({
    bySlug: (slug) => products.filter((p) => p.brandSlug === slug),
    byCompany: (companyName) => {
        const target = companyName.toLowerCase().trim();
        return products.filter(
            (p) => (p.brandName && p.brandName.toLowerCase() === target) || (p.division && p.division.toLowerCase() === target),
        );
    },
    brands,
});

const titleCase = (s: string) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

/** Nicer display name from the logo map, e.g. "ABBOTT" -> "Abbott Pharma". */
const formatPretty = (originalName: string) => {
    const snakeSlug = originalName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const kebabSlug = originalName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const filename = (logoMap as Record<string, string>)[snakeSlug] || (logoMap as Record<string, string>)[kebabSlug];
    if (filename) {
        return filename.split('.')[0].split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return originalName;
};

const seoFor = (name: string, products: SearchProduct[]) => {
    const topProducts = products.slice(0, 6);
    const productNames = topProducts.map((p) => p.productName).join(', ');
    const cities = ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Bhilwara', 'Alwar', 'Sikar', 'Pali'];
    const roles = ['Stockist', 'Distributor', 'Wholesaler', 'Supplier', 'Agency', 'C&F'];
    const keywordPermutations: string[] = [];
    cities.forEach((city) => roles.forEach((role) => keywordPermutations.push(`${name} ${role} in ${city}`)));
    topProducts.forEach((p) => keywordPermutations.push(`${p.productName} wholesale price`));
    return {
        seoDescription: `Authorized ${name} Stockist & Wholesaler in Rajasthan. Supply to Jaipur, Jodhpur, Udaipur, Kota. Best rates for ${productNames}. Direct bulk order.`,
        seoKeywords: `${keywordPermutations.slice(0, 40).join(', ')}, ${name} price list rajasthan, wholesale medicine supplier`,
    };
};

/** Exact slug match first, then a loose company-name match. Returns null when no brand matches. */
export function resolveBrandPage(slug: string, lookup: BrandLookup): BrandView | null {
    // Alias slugs ("...-ltd--price-list") resolve to their brand's main slug.
    const brand = lookup.brands.find((b) => b.slug === slug || (b.aliases || []).includes(slug));
    const meta = brand ? { updatedAt: brand.updatedAt, ...(brand.legacy ? { legacy: true } : {}) } : {};
    const brandProducts = lookup.bySlug(brand?.slug || slug);
    if (brandProducts.length > 0) {
        const brandName = formatPretty(brandProducts[0].division || titleCase(slug.replace('-price-list', '')));
        return { brandName, products: brandProducts, ...seoFor(brandName, brandProducts), ...meta };
    }

    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const targetSlug = normalize(slug.replace('-price-list', ''));
    const matchingBrand = lookup.brands.find((b) => {
        const cName = normalize(b.companyName);
        return cName.includes(targetSlug) || targetSlug.includes(cName);
    });
    if (!matchingBrand) return null;

    const fallbackProducts = lookup.byCompany(matchingBrand.companyName);
    if (fallbackProducts.length > 0) {
        return { brandName: matchingBrand.companyName, products: fallbackProducts, ...seoFor(matchingBrand.companyName, fallbackProducts), ...meta };
    }
    return {
        brandName: matchingBrand.companyName,
        products: [],
        seoDescription: '',
        seoKeywords: '',
        error: 'Catalog is currently being updated. Please check back shortly.',
        ...meta,
    };
}
