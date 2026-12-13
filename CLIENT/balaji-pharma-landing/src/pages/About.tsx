import React from 'react';
import SEOHead from '../components/SEOHead';
import { SITE } from '../config/site';
import { About as AboutComponent } from '../components/About';

const About: React.FC = () => {
    return (
        <>
            <SEOHead
                title="About Balaji Pharma - Wholesale Pharma Distributor in Bhilwara, Rajasthan"
                description={`Learn about Balaji Pharma, a wholesale medicines supplier in Bhilwara, Rajasthan. Reliable B2B pharmaceutical partner${SITE.foundingYear ? ` since ${SITE.foundingYear}` : ''}.`}
            />
            <AboutComponent />
        </>
    );
};

export default About;
