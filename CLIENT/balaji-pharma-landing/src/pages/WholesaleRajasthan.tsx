import React from 'react';
import OurBrands from '../components/OurBrands';
import SEOHead from '../components/SEOHead';
import { SITE } from '../config/site';

const WholesaleRajasthan: React.FC = () => {
    return (
        <>
            <SEOHead
                title="Wholesale Medicines Rajasthan | Bulk Pharma Distributor | Balaji Pharma"
                description={`Wholesale medicines distributor in Bhilwara, Rajasthan. We supply Cipla, Sun Pharma, Glenmark${SITE.counts.brands ? ` and ${SITE.counts.brands} brands` : ' and other brands'} to retailers and hospitals in Jaipur, Udaipur and Bhilwara.`}
                keywords="wholesale medicines rajasthan, bulk pharma distributor, pharmaceutical wholesaler bhilwara, medicine supplier jaipur"
            />
            {/* Using the original OurBrands component as the main content for this "Money Page" */}
            <OurBrands />
        </>
    );
};

export default WholesaleRajasthan;
