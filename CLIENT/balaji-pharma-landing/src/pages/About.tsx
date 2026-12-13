import React from 'react';
import SEOHead from '../components/SEOHead';
import { SITE } from '../config/site';
import { About as AboutComponent } from '../components/About';
// Corporate profile and compliance badges (moved here from the homepage in Chunk 10).
import { BusinessDetails } from '../components/BusinessDetails';

const About: React.FC = () => {
    return (
        <>
            <SEOHead
                title="About Balaji Pharma - Wholesale Pharma Distributor in Bhilwara, Rajasthan"
                description={`Learn about Balaji Pharma, a wholesale medicines supplier in Bhilwara, Rajasthan. Reliable B2B pharmaceutical partner${SITE.foundingYear ? ` since ${SITE.foundingYear}` : ''}.`}
            />
            <AboutComponent />
            <BusinessDetails />
        </>
    );
};

export default About;
