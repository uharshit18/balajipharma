import { createContext, useContext } from 'react';
import type { SearchBrand, SearchProduct } from '../utils/searchService';
import type { BrandView } from '../utils/brandPage';

// Data a page needs for its first render. At build time the pre-renderer fills it in;
// in the browser it is read from window.__PAGE_DATA__ so hydration renders the same markup.
export interface PageData {
    /** Brand price-list page */
    brand?: BrandView & { slug: string };
    /** Brand index (/wholesale-medicines-rajasthan): all brands and the first products */
    catalog?: { brands: SearchBrand[]; products: SearchProduct[] };
}

const PageDataContext = createContext<PageData>({});

export const PageDataProvider = PageDataContext.Provider;
export const usePageData = () => useContext(PageDataContext);
