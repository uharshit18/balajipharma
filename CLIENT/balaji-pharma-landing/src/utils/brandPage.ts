import type { BrandFile, SearchProduct } from '../types';

// Turns a compact brand file (/data/brands/<slug>.json) into what the brand page renders.
// Used by the page in the browser and by the pre-renderer at build time, so both agree.

export interface BrandView {
    /** Main slug (alias URLs share the main brand's file) */
    slug: string;
    brandName: string;
    logo: string | null;
    products: SearchProduct[];
    seoDescription: string;
    seoKeywords: string;
    /** When this brand's catalogue data last changed (ISO) */
    updatedAt: string;
    /** Brand no longer in the CRM: last-known product names, no prices */
    legacy: boolean;
    /** Prices kept off the website: no MRP or rate columns */
    hidePrices: boolean;
    /** Unique copy for this brand (paragraphs); empty until the owner writes it */
    about: string[];
}

const seoFor = (name: string, products: SearchProduct[], hidePrices: boolean) => {
    const topProducts = products.slice(0, 6);
    const productNames = topProducts.map((p) => p.productName).join(', ');
    const cities = ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Bhilwara', 'Alwar', 'Sikar', 'Pali'];
    const roles = ['Stockist', 'Distributor', 'Wholesaler', 'Supplier', 'Agency', 'C&F'];
    const keywordPermutations: string[] = [];
    cities.forEach((city) => roles.forEach((role) => keywordPermutations.push(`${name} ${role} in ${city}`)));
    topProducts.forEach((p) => keywordPermutations.push(`${p.productName} wholesale price`));
    return {
        seoDescription: `${name} wholesale stockist in Bhilwara, Rajasthan, supplying Jaipur, Jodhpur, Udaipur and Kota. ${hidePrices ? 'Product list' : 'Price list with MRP'} for ${productNames}.`,
        seoKeywords: `${keywordPermutations.slice(0, 40).join(', ')}, ${name} price list rajasthan, wholesale medicine supplier`,
    };
};

export function brandViewFromFile(file: BrandFile): BrandView {
    const products: SearchProduct[] = file.products.map(([code, name, pack, mrp, composition]) => ({
        productName: name,
        packing: pack,
        mrp: mrp ? String(mrp) : '',
        composition,
        productCode: code,
        saleRate: '',
        division: file.name,
        brandName: file.name,
        brandSlug: file.slug,
    }));
    return {
        slug: file.slug,
        brandName: file.name,
        logo: file.logo,
        products,
        updatedAt: file.updatedAt,
        legacy: Boolean(file.legacy),
        hidePrices: Boolean(file.hidePrices),
        about: file.about || [],
        ...seoFor(file.name, products, Boolean(file.hidePrices)),
    };
}
