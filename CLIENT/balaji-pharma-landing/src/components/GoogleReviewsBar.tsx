import React, { useEffect, useState } from 'react';
import { Phone, Star } from 'lucide-react';
import { SITE, MOBILE, telHref, displayPhone } from '../config/site';

const REVIEWS_URL = 'https://share.google/tScfngwy6qG28r6lN';
const LETTERS = [['G', '#4285F4'], ['o', '#EA4335'], ['o', '#FBBC05'], ['g', '#4285F4'], ['l', '#34A853'], ['e', '#EA4335']];

const Stars: React.FC<{ className: string }> = ({ className }) => (
    <span className={`flex w-max gap-0.5 ${className}`}>
        {LETTERS.slice(1).map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
    </span>
);

// White bar under the hero: Google rating on the left, phone number on the right (phones have a Call button at the
// bottom of every page, so there it is the rating only).
// Shows the figures from site.config.json first, then the live ones from /api/google-rating.
export const GoogleReviewsBar: React.FC = () => {
    const [live, setLive] = useState({ rating: Number(SITE.claims.googleRating), count: Number(SITE.claims.googleReviewCount), url: REVIEWS_URL });

    useEffect(() => {
        fetch('/api/google-rating')
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => d && setLive(d))
            .catch(() => {}); // offline or not set up: keep the figures already shown
    }, []);

    const rating = live.rating.toFixed(1);
    return (
        <section aria-label="Google rating" className="bg-white border-b border-line shadow-rest">
            <div className="max-w-5xl mx-auto px-4 py-3 md:py-6 flex items-center justify-center md:justify-between gap-x-10">
                <div className="flex items-center gap-5">
                    <span className="text-2xl md:text-3xl font-bold tracking-tighter select-none" aria-hidden="true">
                        {LETTERS.map(([letter, color], i) => <span key={i} style={{ color }}>{letter}</span>)}
                    </span>
                    <div>
                        <div className="flex items-center gap-2" role="img" aria-label={`Rated ${rating} out of 5 on Google`}>
                            <span className="text-lg font-bold text-ink tabular-nums">{rating}</span>
                            <span className="relative">
                                <Stars className="text-slate-200" />
                                <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(live.rating / 5) * 100}%` }}>
                                    <Stars className="text-[#FBBC05]" />
                                </span>
                            </span>
                        </div>
                        <a href={live.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-sm text-muted hover:text-brandBlue underline whitespace-nowrap">
                            {live.count} reviews on Google Maps
                        </a>
                    </div>
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <span className="flex w-12 h-12 rounded-full bg-blue-50 items-center justify-center" aria-hidden="true">
                        <Phone className="w-6 h-6 text-brandBlue" />
                    </span>
                    <div>
                        <a href={telHref(MOBILE)} className="inline-block text-2xl font-bold text-ink hover:text-brandBlue tabular-nums">{displayPhone(MOBILE)}</a>
                        <p className="text-sm text-muted">Call for bulk orders</p>
                    </div>
                </div>
            </div>
        </section>
    );
};
