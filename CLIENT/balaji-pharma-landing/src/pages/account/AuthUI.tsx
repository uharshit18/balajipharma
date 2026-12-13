import React from 'react';
import SEOHead from '../../components/SEOHead';

// Shared building blocks for the retailer account pages (login, register, account, admin).

export const AuthShell: React.FC<{ title: string; seoTitle: string; wide?: boolean; children: React.ReactNode }> = ({ title, seoTitle, wide, children }) => (
    <div className="min-h-[70vh] bg-slate-50 pt-28 pb-16 px-4">
        <SEOHead title={seoTitle} description="Retailer account for licensed buyers of Balaji Pharma." noindex />
        <div className={`${wide ? 'max-w-5xl' : 'max-w-md'} mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8`}>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{title}</h1>
            {children}
        </div>
    </div>
);

export const Field: React.FC<{
    label: string;
    name: string;
    type?: string;
    value: string;
    onChange: (v: string) => void;
    autoComplete?: string;
    hint?: string;
    minLength?: number;
}> = ({ label, name, type = 'text', value, onChange, autoComplete, hint, minLength }) => (
    <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            required
            minLength={minLength}
            value={value}
            autoComplete={autoComplete}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-12 px-3 rounded-lg border border-slate-300 focus:border-brandBlue focus:ring-2 focus:ring-brandBlue/30 outline-none"
        />
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
);

export const SubmitButton: React.FC<{ busy: boolean; children: React.ReactNode }> = ({ busy, children }) => (
    <button type="submit" disabled={busy} className="w-full h-12 rounded-lg bg-brandBlue text-white font-semibold disabled:opacity-60">
        {busy ? 'Please wait…' : children}
    </button>
);

export const ErrorText: React.FC<{ message: string }> = ({ message }) =>
    message ? <p role="alert" className="mb-4 text-sm text-red-600">{message}</p> : null;

/** Only same-site paths are allowed after login (no open redirects). */
export const safeNext = (next: string | null) =>
    next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/account';
