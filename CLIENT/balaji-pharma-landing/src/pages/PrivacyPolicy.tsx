import React from 'react';
import { SITE, Fact } from '../config/site';
import { LegalPage, H2, BusinessDetailsBlock } from '../components/LegalPage';
import { GA4_ENABLED as GA4_ON } from '../utils/analytics';

export const PrivacyPolicy: React.FC = () => {
    const p = SITE.policies;
    return (
        <LegalPage
            title="Privacy Policy"
            seoTitle={`Privacy Policy | ${SITE.name} ${SITE.address.city}, ${SITE.address.region}`}
            description={`How ${SITE.name}, a wholesale pharmaceutical distributor in ${SITE.address.city}, ${SITE.address.region}, collects and uses business contact details.`}
        >
            <p>
                This policy explains what information {SITE.name} collects through this website and how we use it.
            </p>

            <H2>1. What we collect</H2>
            <p>When you send an enquiry or an order list, or create a retailer account, we receive the details you enter, such as:</p>
            <ul className="list-disc pl-6 space-y-1">
                <li>your name, shop or business name, and drug licence number;</li>
                <li>phone number, email address and city;</li>
                <li>the products and quantities you ask about, and your message.</li>
            </ul>
            <p>
                Retailer accounts (for trade rates and stock) store your name, shop name, drug licence number, mobile number and
                email in our account database, with your password kept only in scrambled (hashed) form. Logging in sets a cookie
                that keeps you signed in; it is used for nothing else.
            </p>
            <p>
                If you log in with Google or Facebook, they give us your name, email address and profile picture link, which we use
                only for your account here. We never see your Google or Facebook password and cannot post for you.
            </p>
            <p>
                Enquiry forms are delivered to us by email through EmailJS. If you choose WhatsApp, your message goes through
                WhatsApp and is also subject to WhatsApp's own terms. We do not take card or bank payments on this website.
            </p>

            <H2>2. What stays on your device</H2>
            <p>
                Your browser keeps your order list in its local storage, plus a note that you have logged in before. This stays on
                your device and is sent to us only when you choose to send an order. You can clear it at any time in
                your browser settings.
            </p>
            <p>
                We use Vercel Web Analytics to count page views. It gives us totals only, without cookies, and does not identify you.
                {GA4_ON && (
                    <>
                        {' '}We also use Google Analytics to see which pages and buttons are used, such as call, WhatsApp and order-list
                        buttons. Google Analytics sets cookies on your device and does not receive your name, phone number or order
                        details.
                    </>
                )}
                Map sections are embedded from Google Maps, which may set its own cookies.
            </p>

            <H2>3. How we use your information</H2>
            <ul className="list-disc pl-6 space-y-1">
                <li>to reply to your enquiry and process your orders;</li>
                <li>to check that you hold a valid drug licence before we supply medicines;</li>
                <li>to issue invoices and keep the records that tax and drug laws require.</li>
            </ul>

            <H2>4. Sharing</H2>
            <p>
                We do not sell or rent your information. We share it only with services that run this website (Vercel for hosting,
                EmailJS and Gmail for email delivery), and with authorities when the law requires it.
            </p>

            <H2>5. How long we keep it</H2>
            <p>
                We keep enquiry and order records{' '}
                {p.dataRetentionPeriod === null ? 'only as long as we need them for the uses above' : <>for <Fact value={p.dataRetentionPeriod} label="retention period" /></>},
                or longer where the law requires.
            </p>

            <H2>6. Your choices</H2>
            <p>
                You can ask us to show, correct or delete the information we hold about you, except records we must keep by law.
            </p>

            <H2>7. Grievance officer and contact</H2>
            <p>
                Grievance officer: <Fact value={p.grievanceOfficerName} label="grievance officer name" />. Email:{' '}
                <Fact value={SITE.email} label="email" />.
            </p>
            <BusinessDetailsBlock />
        </LegalPage>
    );
};

export default PrivacyPolicy;
