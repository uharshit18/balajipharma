import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

// Shown for unknown URLs. On Vercel the same page is served from /404.html with a real 404 status.
// Dark header band like the other pages, so the transparent navbar (white text) is readable on top of it.
const NotFound: React.FC = () => (
    <div className="min-h-[70vh] bg-slate-50">
        <SEOHead title="Page not found | Balaji Pharma" description="This page does not exist." noindex />
        <div className="bg-slate-900 text-white pt-32 pb-14 px-4 text-center">
            <p className="text-sm font-bold text-blue-300 uppercase tracking-widest mb-2">Error 404</p>
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Page not found</h1>
            <p className="text-slate-300">The page you were looking for doesn't exist or has moved.</p>
        </div>
        <div className="max-w-xl mx-auto px-4 py-12">
            <div className="flex flex-wrap justify-center gap-3">
                <Link to="/" className="inline-flex items-center min-h-12 px-6 rounded-control bg-brandBlue hover:bg-blue-700 text-white font-semibold">Go to homepage</Link>
                <Link to="/wholesale-medicines-rajasthan" className="inline-flex items-center min-h-12 px-6 rounded-control border border-slate-300 bg-white font-semibold text-slate-800 hover:border-brandBlue">Browse brands</Link>
                <Link to="/contact" className="inline-flex items-center min-h-12 px-6 rounded-control border border-slate-300 bg-white font-semibold text-slate-800 hover:border-brandBlue">Contact us</Link>
            </div>
        </div>
    </div>
);

export default NotFound;
