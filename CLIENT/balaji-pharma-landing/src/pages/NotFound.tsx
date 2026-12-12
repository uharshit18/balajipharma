import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

// Shown for unknown URLs. On Vercel the same page is served from /404.html with a real 404 status.
const NotFound: React.FC = () => (
    <div className="min-h-[70vh] bg-slate-50 pt-32 pb-16 px-4">
        <SEOHead title="Page not found | Balaji Pharma" description="This page does not exist." noindex />
        <div className="max-w-xl mx-auto text-center">
            <p className="text-sm font-bold text-brandBlue uppercase tracking-widest mb-2">Error 404</p>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Page not found</h1>
            <p className="text-slate-600 mb-8">The page you were looking for doesn't exist or has moved.</p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link to="/" className="px-6 py-3 rounded-xl bg-brandBlue text-white font-semibold">Go to homepage</Link>
                <Link to="/wholesale-medicines-rajasthan" className="px-6 py-3 rounded-xl border border-slate-300 font-semibold text-slate-800">Browse brands</Link>
                <Link to="/contact" className="px-6 py-3 rounded-xl border border-slate-300 font-semibold text-slate-800">Contact us</Link>
            </div>
        </div>
    </div>
);

export default NotFound;
