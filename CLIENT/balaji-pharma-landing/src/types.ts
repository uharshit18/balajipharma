export interface NavItem {
  label: string;
  href: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
  stats: { value: string; label: string; }[];
}

export interface TestimonialItem {
  id: number;
  quote: string;
  author: string;
  role: string;
  image: string;
}

export interface FooterLink {
  label: string;
  href: string;
}
// ---- Catalogue (built from the CRM export; see scripts/build-data-files.mjs) ----

/** A product as the UI and cart use it. saleRate/stock come from the private /api/stock feed. */
export interface SearchProduct {
  productName: string;
  packing: string;
  mrp: string;
  saleRate: string;
  division: string;
  brandName: string;
  brandSlug: string;
  productCode?: string;
  stock?: string;
}

/** One brand in the brand index (/data/brands/index.json). */
export interface BrandSummary {
  slug: string;
  name: string;
  logo: string | null;
  count: number;
  updatedAt: string;
  legacy?: boolean;
}

/** Homepage data (/data/home.json). */
export interface HomeData {
  /** Medicines per type, keyed as in config/medicineForms.json */
  forms: Record<string, number>;
  updated: BrandSummary[];
}

/** Compact public brand file (/data/brands/<slug>.json): only the columns the page shows. */
export interface BrandFile {
  slug: string;
  name: string;
  logo: string | null;
  updatedAt: string;
  legacy?: boolean;
  /** Trade rate kept off the website (site.config.json hideRatesFor) */
  hideRates?: boolean;
  /** [code, name, pack, mrp (0 = none)] */
  products: [string, string, string, number][];
  /** Owner-written copy about this brand (content/brands/<slug>.md), one string per paragraph */
  about?: string[];
}
