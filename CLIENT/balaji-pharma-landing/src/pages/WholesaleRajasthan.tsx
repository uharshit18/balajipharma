import React from 'react';
import OurBrands from '../components/OurBrands';
import SEOHead from '../components/SEOHead';
import { SITE, absoluteUrl } from '../config/site';
import { usePageData } from '../context/PageData';

const WholesaleRajasthan: React.FC = () => {
    // ItemList of every brand page, from the same brand index the grid shows (pre-rendered with the page).
    const brands = usePageData().catalog?.brands || [];
    const schema = brands.length
        ? JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Pharmaceutical brands supplied by Balaji Pharma',
            numberOfItems: brands.length,
            itemListElement: brands.map((b, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: b.name,
                url: absoluteUrl(`/wholesale-medicines/pharmaceutical-brands/${b.slug}`),
            })),
        })
        : undefined;
    return (
        <>
            <SEOHead
                title="Wholesale Medicines Rajasthan | Bulk Pharma Distributor | Balaji Pharma"
                description={`Wholesale medicines distributor in Bhilwara, Rajasthan. We supply Cipla, Sun Pharma, Glenmark${SITE.counts.brands ? ` and ${SITE.counts.brands} brands` : ' and other brands'} to retailers and hospitals in Jaipur, Udaipur and Bhilwara.`}
                keywords="wholesale medicines rajasthan, bulk pharma distributor, pharmaceutical wholesaler bhilwara, medicine supplier jaipur"
                breadcrumbs={[{ name: 'Brands', path: '/wholesale-medicines-rajasthan' }]}
                schema={schema}
            />
            {/* Using the original OurBrands component as the main content for this "Money Page" */}
            <OurBrands />
        </>
    );
};

export default WholesaleRajasthan;
