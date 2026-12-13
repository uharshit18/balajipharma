import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MessageCircle, ShieldCheck, Star, CalendarRange, Package, FileBadge } from 'lucide-react';
import { SITE, Fact, waLink, formatDate, yearsInBusiness } from '../config/site';
import { LOGO_URL } from '../constants';

const REVIEWS_URL = 'https://share.google/tScfngwy6qG28r6lN';

// Homepage hero: one promise, one big search box, a WhatsApp order button and a row of real facts from
// site.config.json. No stock photos or faces; the licence card on the right is built from the same facts.
// The search box is a plain GET form, so it works before scripts load (and without them).
export const Hero: React.FC = () => {
    const navigate = useNavigate();
    const years = yearsInBusiness();

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Read the box itself: text typed before the page finished loading is kept.
        const term = String(new FormData(e.currentTarget as HTMLFormElement).get('q') || '').trim();
        navigate(term ? `/wholesale-medicines-rajasthan?q=${encodeURIComponent(term)}` : '/wholesale-medicines-rajasthan');
    };

    const trust = [
        years && { icon: CalendarRange, text: <>{years} years · since <Fact value={SITE.foundingYear} label="founding year" /></> },
        { icon: Package, text: <><Fact value={SITE.counts.products} label="product count" /> medicines · <Fact value={SITE.counts.brands} label="brand count" /> brands</> },
        { icon: FileBadge, text: <>Drug licence valid to <Fact value={formatDate(SITE.licences.drugLicenceValidUntil)} label="drug licence expiry" /></> },
    ].filter(Boolean) as { icon: typeof Search; text: React.ReactNode }[];

    return (
        <section className="relative bg-surface-dark overflow-hidden pt-24 pb-10 md:pt-36 md:pb-20">
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div className="absolute top-24 -right-40 w-[560px] h-[560px] rounded-full bg-brandBlue/20 blur-3xl" />
                <div className="absolute -bottom-40 -left-24 w-[420px] h-[420px] rounded-full bg-teal-500/10 blur-3xl" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-16 items-center">
                <div className="min-w-0">
                    <p className="inline-flex items-start gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-blue-200 text-sm font-medium mb-5">
                        <ShieldCheck size={16} aria-hidden="true" /> Licensed drug wholesaler · {SITE.address.city}, Rajasthan
                    </p>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mb-5">
                        Wholesale Pharmaceuticals <span className="text-blue-300">in Rajasthan</span>
                    </h1>

                    <p className="text-lg md:text-xl text-slate-300 mb-7 max-w-xl leading-relaxed">
                        Search medicines, add them to an order list and send it on WhatsApp. Genuine stock and same-day dispatch in {SITE.address.city}.
                    </p>

                    <form action="/wholesale-medicines-rajasthan" method="get" role="search" onSubmit={onSubmit} className="max-w-xl">
                        <label htmlFor="hero-search" className="sr-only">Search medicines or brands</label>
                        <div className="flex items-center bg-white rounded-card shadow-overlay p-1.5 focus-within:ring-2 focus-within:ring-blue-300">
                            <Search className="ml-3 text-slate-500 w-5 h-5 shrink-0" aria-hidden="true" />
                            <input
                                id="hero-search"
                                name="q"
                                type="search"
                                placeholder={`Search ${SITE.counts.products || ''} medicines or ${SITE.counts.brands || ''} brands`.replace(/\s+/g, ' ')}
                                className="flex-1 min-w-0 h-12 px-3 text-base text-ink placeholder:text-slate-500 bg-transparent outline-none focus-visible:outline-none"
                                autoComplete="off"
                                enterKeyHint="search"
                            />
                            <button type="submit" className="h-12 px-5 rounded-control bg-brandBlue text-white font-semibold hover:bg-blue-700 transition-colors duration-fast">
                                Search
                            </button>
                        </div>
                    </form>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                        <a
                            href={waLink('Hi Balaji Pharma, I want to place an order.')}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 min-h-12 px-5 rounded-control bg-[#1a7f42] text-white font-semibold hover:bg-[#166b37] transition-colors duration-fast"
                        >
                            <MessageCircle size={20} aria-hidden="true" /> Order on WhatsApp
                        </a>
                        {SITE.claims.googleRating && (
                            <a href={REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 text-sm text-slate-300 hover:text-white">
                                <Star size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
                                <span className="font-semibold text-white">{SITE.claims.googleRating}</span> on Google reviews
                            </a>
                        )}
                    </div>

                    <ul className="mt-6 md:mt-8 grid sm:grid-cols-3 gap-3 text-sm text-slate-300 max-w-2xl">
                        {trust.map(({ icon: Icon, text }, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <Icon size={18} className="text-blue-300 shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Licence card: real registration details, readable as text (no image with baked-in words) */}
                <div className="hidden lg:block">
                    <div className="relative rounded-card bg-white p-7 shadow-overlay">
                        <div className="flex items-center gap-4 pb-5 border-b border-line">
                            <img src={LOGO_URL} alt="" width="97" height="126" className="h-14 w-auto" />
                            <div>
                                <p className="text-lg font-bold text-ink leading-tight">{SITE.name}</p>
                                <p className="text-sm text-muted">Wholesalers & distributors, {SITE.address.city}</p>
                            </div>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-muted">Drug licence (Form 20B / 21B)</dt>
                                <dd className="font-semibold text-ink tabular-nums text-right">
                                    <Fact value={SITE.licences.form20B} label="20B number" /> / <Fact value={SITE.licences.form21B} label="21B number" />
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-muted">Valid until</dt>
                                <dd className="font-semibold text-ink"><Fact value={formatDate(SITE.licences.drugLicenceValidUntil)} label="drug licence expiry" /></dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-muted">GSTIN</dt>
                                <dd className="font-semibold text-ink tabular-nums"><Fact value={SITE.gstin} label="GSTIN" /></dd>
                            </div>
                            {SITE.licences.fssai !== null && (
                                <div className="flex justify-between gap-4 py-3">
                                    <dt className="text-muted">FSSAI licence</dt>
                                    <dd className="font-semibold text-ink tabular-nums"><Fact value={SITE.licences.fssai} label="FSSAI number" /></dd>
                                </div>
                            )}
                        </dl>
                        <Link to="/compliance" className="mt-4 inline-flex items-center min-h-11 text-sm font-semibold text-brandBlue hover:underline">
                            View licences and compliance
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};
