import React, { useEffect, useRef, useState } from 'react';
import { BadgeIndianRupee, PackageCheck, RotateCcw } from 'lucide-react';
import SEOHead from '../../components/SEOHead';

// Shared building blocks for the retailer account pages (login, register, account, admin).

// Indian mobile: 10 digits starting 6-9, with or without +91 / 0 (same rule as api/_auth.js)
export const MOBILE_PATTERN = String.raw`\s*(\+91|91|0)?\s*[6-9]\d{4}(?:\s|-)?\d{5}\s*`;

// "Why log in" panel shown beside the login and register forms.
export const WhyLogin: React.FC = () => (
    <aside aria-label="Why log in" className="rounded-card bg-surface-dark text-white p-6 md:p-8">
        <h2 className="text-lg font-bold mb-4">With a retailer account</h2>
        <ul className="space-y-4 text-sm text-slate-300">
            <li className="flex gap-3"><BadgeIndianRupee size={20} className="text-teal-400 shrink-0" aria-hidden="true" /><span><strong className="block text-white">Trade rates</strong>Your net rate beside the MRP on every price list.</span></li>
            <li className="flex gap-3"><PackageCheck size={20} className="text-teal-400 shrink-0" aria-hidden="true" /><span><strong className="block text-white">Live stock</strong>See what is in stock before you order, updated through the day.</span></li>
            <li className="flex gap-3"><RotateCcw size={20} className="text-teal-400 shrink-0" aria-hidden="true" /><span><strong className="block text-white">Faster repeat orders</strong>Your shop details fill in, and your last order list can be repeated.</span></li>
        </ul>
        <p className="mt-5 text-xs text-slate-400">For licensed buyers only. Sign up with your mobile number and email to see trade rates and stock straight away.</p>
    </aside>
);

export const AuthShell: React.FC<{ title: string; seoTitle: string; wide?: boolean; aside?: React.ReactNode; children: React.ReactNode }> = ({ title, seoTitle, wide, aside, children }) => (
    <div className="min-h-[70vh] bg-surface-alt pt-28 pb-16 px-4">
        <SEOHead title={seoTitle} description="Retailer account for licensed buyers of Balaji Pharma." noindex />
        <div className={`${wide ? 'max-w-5xl' : aside ? 'max-w-4xl grid md:grid-cols-[1fr_0.85fr] gap-6 items-start' : 'max-w-md'} mx-auto`}>
            <div className="bg-white rounded-card shadow-rest border border-line p-6 md:p-8">
                <h1 className="text-2xl font-bold text-ink mb-6">{title}</h1>
                {children}
            </div>
            {aside}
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
    optional?: boolean;
    pattern?: string;
}> = ({ label, name, type = 'text', value, onChange, autoComplete, hint, minLength, optional = false, pattern }) => {
    // Inline validation: a field is checked when the visitor leaves it, and re-checked as they fix it.
    const [problem, setProblem] = useState('');
    // Text typed or autofilled before the page's scripts loaded: take it over instead of losing it.
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (input.current?.value) onChange(input.current.value);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const check = (el: HTMLInputElement) => setProblem(el.validity.valid ? '' : el.validationMessage);
    const describedBy = [hint && `${name}-hint`, problem && `${name}-error`].filter(Boolean).join(' ') || undefined;
    return (
        <div className="mb-4">
            <label htmlFor={name} className="block text-sm font-medium text-ink mb-1">
                {label}
                {optional && <span className="font-normal text-muted"> (optional)</span>}
            </label>
            <input
                ref={input}
                id={name}
                name={name}
                type={type}
                required={!optional}
                minLength={minLength}
                pattern={pattern}
                value={value}
                autoComplete={autoComplete}
                inputMode={type === 'tel' ? 'tel' : undefined}
                aria-invalid={problem ? true : undefined}
                aria-describedby={describedBy}
                onBlur={(e) => check(e.target)}
                onChange={(e) => {
                    onChange(e.target.value);
                    if (problem) check(e.target);
                }}
                className={`w-full h-12 px-3 rounded-control border outline-none focus:ring-2 focus:ring-brandBlue/30 ${problem ? 'border-danger' : 'border-slate-300 focus:border-brandBlue'}`}
            />
            {hint && <p id={`${name}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
            {problem && <p id={`${name}-error`} className="mt-1 text-sm text-red-700">{problem}</p>}
        </div>
    );
};

export const SubmitButton: React.FC<{ busy: boolean; children: React.ReactNode }> = ({ busy, children }) => {
    // Off until the page's scripts have loaded: before that the browser would send the form itself and put what was
    // typed, password included, in the page address.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    return (
        <button type="submit" disabled={busy || !ready} className={`w-full h-12 rounded-control bg-brandBlue hover:bg-blue-700 text-white font-semibold ${busy ? 'opacity-60' : ''}`}>
            {busy ? 'Please wait…' : children}
        </button>
    );
};

export const ErrorText: React.FC<{ message: string }> = ({ message }) =>
    message ? <p role="alert" className="mb-4 text-sm text-red-600">{message}</p> : null;

/** Only same-site paths are allowed after login (no open redirects). */
export const safeNext = (next: string | null) =>
    next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/account';
