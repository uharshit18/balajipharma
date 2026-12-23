import React from 'react';
import { Link } from 'react-router-dom';
import { SITE, Fact } from '../config/site';
import { LegalPage, H2, BusinessDetailsBlock } from '../components/LegalPage';

export const ReturnsPolicy: React.FC = () => {
    const p = SITE.policies;
    return (
        <LegalPage
            title="Returns Policy"
            seoTitle={`Returns Policy | ${SITE.name} ${SITE.address.city}, ${SITE.address.region}`}
            description={`Returns, damaged goods and expiry policy for licensed buyers of ${SITE.name}, wholesale pharmaceutical distributor in ${SITE.address.city}, ${SITE.address.region}.`}
        >
            <p>
                This policy applies to goods bought from {SITE.name} by licensed buyers under our{' '}
                <Link to="/terms-of-service" className="text-brandBlue underline">Terms of Sale</Link>. Returns are accepted only from
                the buyer named on our invoice, quoting the invoice number.
            </p>

            <H2>1. Damaged, wrong or short supply</H2>
            <p>
                Please report damaged, wrong or missing items within <Fact value={p.returnWindow} label="return window" /> of
                delivery, with photos where possible. After checking, we will replace the goods or issue a credit note.
            </p>

            <H2>2. Expiry and near-expiry stock</H2>
            <p><Fact value={p.expiryReturnTerms} label="expiry / near-expiry return terms" /></p>

            {p.nonReturnableItems !== null && (
                <>
                    <H2>3. Items we cannot take back</H2>
                    <p><Fact value={p.nonReturnableItems} label="non-returnable items (e.g. cold-chain goods, broken seals)" /></p>
                </>
            )}

            <H2>{p.nonReturnableItems === null ? 3 : 4}. Credit notes</H2>
            <p>
                Approved returns are settled by a credit note against your account
                {p.creditNoteTimeline !== null && <> within <Fact value={p.creditNoteTimeline} label="credit note timeline" /></>}.
            </p>

            <H2>{p.nonReturnableItems === null ? 4 : 5}. How to request a return</H2>
            <p>Contact us with your invoice number and the items concerned:</p>
            <BusinessDetailsBlock />
        </LegalPage>
    );
};

export default ReturnsPolicy;
