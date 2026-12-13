import React from 'react';
import SEOHead from '../components/SEOHead';
import { ContactForm } from '../components/ContactForm';

const Contact: React.FC = () => {
    return (
        <>
            <SEOHead
                title="Contact Balaji Pharma - Wholesale Medicines, Bhilwara, Rajasthan"
                description="Contact Balaji Pharma in Bhilwara, Rajasthan for bulk medicine orders, trade rates and distributor enquiries."
            />
            <div className="pt-8">
                <ContactForm asPageTitle />
            </div>
        </>
    );
};

export default Contact;
