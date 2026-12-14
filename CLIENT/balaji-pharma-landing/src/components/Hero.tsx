import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MessageCircle, ShieldCheck, Star, CalendarRange, Package, FileBadge, Clock, CheckCircle2 } from 'lucide-react';
import { SITE, Fact, waLink, formatDate, yearsInBusiness } from '../config/site';

const REVIEWS_URL = 'https://share.google/tScfngwy6qG28r6lN';
// Background warehouse photo (same image, 20% opacity and gradients as before Chunk 10). Home.tsx preloads it.
export const HERO_BG = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=50&fm=webp';
export const HERO_BG_SRCSET = `${HERO_BG}&w=400 400w, ${HERO_BG}&w=800 800w, ${HERO_BG}&w=1200 1200w`;
export const HERO_BG_SIZES = '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px';

// Homepage hero: one promise, one big search box, a WhatsApp order button and a row of real facts from
// site.config.json, over the warehouse photo; the original collage on the right (large screens).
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
        <section className="relative bg-slate-900 overflow-hidden pt-24 pb-10 md:pt-36 md:pb-20">
            <div className="absolute inset-0 z-0 bg-slate-900" aria-hidden="true">
                <img
                    src={`${HERO_BG}&w=1200`}
                    srcSet={HERO_BG_SRCSET}
                    sizes={HERO_BG_SIZES}
                    alt=""
                    className="w-full h-full object-cover opacity-20"
                    width="1200"
                    height="800"
                    loading="eager"
                    fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900/40"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                <div className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-brandBlue rounded-full blur-3xl opacity-10"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-400 rounded-full blur-3xl opacity-10"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-16 items-center">
                <div className="min-w-0">
                    <p className="inline-flex items-start gap-2 px-3 py-1.5 rounded-2xl sm:rounded-full bg-white/5 border border-white/10 text-blue-200 text-sm font-medium mb-5">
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

                {/* The original collage (resized WebP copies of /assets/BANNER-IAMGE.png, 36-96 KB instead of 6 MB) */}
                <div className="relative hidden lg:block">
                    <div className="relative flex justify-end">
                        <div className="absolute -top-6 right-8 z-20 bg-white/95 backdrop-blur-md p-3 rounded-card shadow-overlay border border-white/20 flex items-center gap-3">
                            <span className="bg-orange-50 p-2 rounded-full shrink-0" aria-hidden="true">
                                <Clock className="w-5 h-5 text-orange-600" />
                            </span>
                            <span>
                                <span className="block text-sm font-bold text-ink leading-tight">Swift Dispatch</span>
                                <span className="block text-xs text-muted font-medium">Same-day in {SITE.address.city}</span>
                            </span>
                        </div>

                        <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-blue-900/40 ring-1 ring-white/10 w-full max-w-[560px]">
                            <img
                                src="/assets/hero-collage-560.webp"
                                srcSet="/assets/hero-collage-560.webp 560w, /assets/hero-collage-840.webp 840w, /assets/hero-collage-1120.webp 1120w"
                                sizes="(min-width: 1280px) 560px, 45vw"
                                alt="Wide product range, fast delivery, digital ordering and quality assurance at Balaji Pharma"
                                width="560"
                                height="305"
                                loading="lazy"
                                decoding="async"
                                className="w-full h-auto"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-60" aria-hidden="true"></div>
                        </div>

                        <div className="absolute -bottom-6 left-8 z-20 bg-white/95 backdrop-blur-md p-3 rounded-card shadow-overlay border border-white/20 flex items-center gap-3">
                            <span className="bg-emerald-50 p-2 rounded-full shrink-0" aria-hidden="true">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </span>
                            <span>
                                <span className="block text-sm font-bold text-ink leading-tight">Quality Checked</span>
                                <span className="block text-xs text-muted font-medium">100% Genuine Stock</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
