import React from 'react';
import { Link } from 'react-router-dom';
import { SITE, Fact } from '../config/site';
import { LegalPage, H2, BusinessDetailsBlock } from '../components/LegalPage';

// URL stays /terms-of-service (rule: never change live URLs); the content is the Terms of Sale.
export const TermsOfService: React.FC = () => {
    const p = SITE.policies;
    return (
        <LegalPage
            title="Terms of Sale"
            seoTitle={`Terms of Sale | ${SITE.name} ${SITE.address.city}, ${SITE.address.region}`}
            description={`Terms of sale for ${SITE.name}, a wholesale pharmaceutical distributor in ${SITE.address.city}, ${SITE.address.region}. We supply licensed buyers only.`}
        >
            <p>
                These terms apply to every sale by {SITE.name}. By placing an order through this website, WhatsApp, phone or our
                enquiry form, you accept them.
            </p>

            <H2>1. Licensed buyers only</H2>
            <p>
                We are a wholesale (B2B) distributor and do not sell to consumers. We supply only businesses that hold a valid drug
                licence issued under the Drugs and Cosmetics Act, 1940 (for example a retail or wholesale licence), and a GST
                registration where one applies. Hospitals, nursing homes and clinics must hold the registrations that apply to them.
            </p>
            <p>
                Before the first supply we verify your licence, and we may ask for copies at any time. We may refuse or cancel an
                order if a licence is missing, expired, suspended or does not cover the products ordered.
            </p>

            <H2>2. Prescription and scheduled medicines</H2>
            <p>
                Medicines listed in Schedules H, H1 and X are supplied only to buyers authorised to deal in them, and only with the
                records and documents the law requires.
            </p>

            <H2>3. Prices and stock</H2>
            <p>
                Prices and stock shown on this website are indicative and may change without notice. The price on our invoice is
                the price that applies. No product may be resold above the MRP printed on its pack.
            </p>

            <H2>4. Orders</H2>
            <p>
                An order is accepted only when we confirm it or issue an invoice. We may limit quantities.
            </p>

            <H2>5. Delivery</H2>
            <p>
                Delivery times are estimates and are confirmed when we accept your order. Please check goods on delivery and report
                any damage, shortage or wrong item as described in our <Link to="/returns-policy" className="text-brandBlue underline">Returns Policy</Link>.
            </p>

            <H2>6. Payment</H2>
            <p><Fact value={p.paymentTerms} label="payment terms (e.g. credit period, accepted methods)" /></p>

            <H2>7. Returns</H2>
            <p>
                Returns are handled under our <Link to="/returns-policy" className="text-brandBlue underline">Returns Policy</Link>.
            </p>

            <H2>8. Liability</H2>
            <p>
                Our liability for any order is limited to the invoice value of the goods concerned. We are not liable for indirect
                or consequential loss.
            </p>

            <H2>9. Law and jurisdiction</H2>
            <p>
                These terms are governed by the laws of India.
                {p.jurisdictionCity !== null && (
                    <> Courts at <Fact value={p.jurisdictionCity} label="jurisdiction city" /> have jurisdiction.</>
                )}
            </p>

            <H2>10. Our details</H2>
            <BusinessDetailsBlock />
        </LegalPage>
    );
};

export default TermsOfService;
