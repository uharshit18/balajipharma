import React from 'react';
import SEOHead from '../components/SEOHead';
import { ContactForm } from '../components/ContactForm';

const Contact: React.FC = () => {
    return (
        <>
            <SEOHead
                title="Contact Wholesale Pharma"
                description="Contact Balaji Pharma for bulk orders and distributor inquiries."
            />
            <div className="pt-8">
                <ContactForm asPageTitle />
            </div>
        </>
    );
};

export default Contact;
