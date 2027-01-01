import { createContext, useContext } from 'react';
import type { BrandFile, BrandSummary, HomeData } from '../types';

// Data a page needs for its first render. At build time the pre-renderer fills it in;
// in the browser it is read from window.__PAGE_DATA__ so hydration renders the same markup.
export interface PageData {
    /** Brand price-list page: the URL slug it was rendered for (may be an alias) and the brand's file */
    brand?: { urlSlug: string; file: BrandFile };
    /** Brand index (/wholesale-medicines-rajasthan): all brands */
    catalog?: { brands: BrandSummary[] };
    /** Homepage: medicines per type and the latest updated price lists */
    home?: HomeData;
    /** The 404 page (served for every unknown URL) */
    notFound?: boolean;
}

const PageDataContext = createContext<PageData>({});

export const PageDataProvider = PageDataContext.Provider;
export const usePageData = () => useContext(PageDataContext);
