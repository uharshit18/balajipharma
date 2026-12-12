import React from 'react';
import SEOHead from './SEOHead';
import { SITE, Fact, LANDLINE, MOBILE, displayPhone, ADDRESS_LINE_1, ADDRESS_LINE_2 } from '../config/site';

// Shared layout for Privacy Policy, Terms of Sale and Returns Policy.
// Business details are read from site.config.json and shown as TODO while blank.

export const LAST_UPDATED = '12 December 2026';

export const H2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h2 className="text-xl font-bold text-slate-900 mt-8 mb-3">{children}</h2>
);

export const BusinessDetailsBlock: React.FC = () => (
    <dl className="grid grid-cols-1 sm:grid-cols-[max-content_1fr] gap-x-6 gap-y-1 text-sm bg-slate-50 border border-slate-200 rounded-xl p-5">
        <dt className="font-semibold">Business</dt><dd>{SITE.name}</dd>
        <dt className="font-semibold">Address</dt><dd><Fact value={ADDRESS_LINE_1} label="street address" />, {ADDRESS_LINE_2}</dd>
        <dt className="font-semibold">GSTIN</dt><dd className="font-mono"><Fact value={SITE.gstin} label="GSTIN" /></dd>
        <dt className="font-semibold">Drug Licence (Form 20B)</dt><dd className="font-mono"><Fact value={SITE.licences.form20B} label="20B number" /></dd>
        <dt className="font-semibold">Drug Licence (Form 21B)</dt><dd className="font-mono"><Fact value={SITE.licences.form21B} label="21B number" /></dd>
        <dt className="font-semibold">Phone</dt><dd><Fact value={displayPhone(LANDLINE || MOBILE)} label="phone" /></dd>
        <dt className="font-semibold">Email</dt><dd><Fact value={SITE.email} label="email" /></dd>
    </dl>
);

export const LegalPage: React.FC<{ title: string; seoTitle: string; description: string; children: React.ReactNode }> = ({
    title,
    seoTitle,
    description,
    children,
}) => (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12">
        <SEOHead title={seoTitle} description={description} />
        <div className="max-w-4xl mx-auto px-4 bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{title}</h1>
            <p className="text-sm text-slate-500 mb-8">Last updated: {LAST_UPDATED}</p>
            <div className="text-slate-700 leading-relaxed space-y-4">{children}</div>
        </div>
    </div>
);
