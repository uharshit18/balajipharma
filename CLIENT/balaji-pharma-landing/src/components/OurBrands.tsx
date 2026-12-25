import React, { useState, useEffect, useRef, startTransition } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Pill, X, MessageCircle } from "lucide-react";
import { useAccount } from "../context/AccountContext";
import { usePageData } from "../context/PageData";
import { SITE, factText, openWhatsApp } from "../config/site";
import { loadSearchIndex, searchCatalog, BrandHit } from "../utils/catalogSearch";
import { loadStock, applyStock } from "../utils/stockFeed";
import { fetchJson, openFromServer } from "../utils/load";
import { formatINR } from "../utils/format";
import { track } from "../utils/analytics";
import { QtyStepper } from "./Cart/QtyStepper";
import type { BrandSummary, SearchProduct } from "../types";

const SEARCH_DELAY_MS = 250;
const LETTERS = [null, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('')] as (string | null)[];

const OurBrands: React.FC = () => {
    // Pre-rendered page ships the brand list, so brand links are in the HTML before scripts run.
    const { catalog } = usePageData();
    const [allBrands, setAllBrands] = useState<BrandSummary[]>(catalog ? catalog.brands : []);
    // ?q= opens the page with a search (the hero search box and the WebSite SearchAction point here).
    const [params] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState("");
    useEffect(() => {
        const q = params.get("q");
        if (q) startTransition(() => setSearchQuery(q)); // after hydration: the pre-rendered page has no query
    }, [params]);
    // A-Z filter for the brand grid ("#" = names that do not start with a letter).
    const [letter, setLetter] = useState<string | null>(null);
    const [brandHits, setBrandHits] = useState<BrandHit[] | null>(null);
    const [productHits, setProductHits] = useState<SearchProduct[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState('');
    const { canSeeTrade } = useAccount();
    const resultsRef = useRef<HTMLDivElement>(null);

    // Client-side navigation to this page: load the brand list (small) if it was not pre-rendered in.
    useEffect(() => {
        if (allBrands.length) return;
        fetchJson<BrandSummary[]>('/data/brands/index.json').then((list) => setAllBrands(list || [])).catch((err) => {
            // Hand the error to LoadErrorBoundary ("Try again") instead of showing an empty brand grid.
            if (!openFromServer()) setAllBrands(() => { throw err; });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Debounced, typo-tolerant search; the index itself loads on first focus (or first search).
    useEffect(() => {
        const q = searchQuery.trim();
        if (q.length < 2) {
            setBrandHits(null);
            setProductHits([]);
            setSearching(false);
            return;
        }
        let cancelled = false;
        setSearching(true);
        const timer = setTimeout(async () => {
            try {
                const res = await searchCatalog(q);
                if (cancelled) return;
                setBrandHits(res.brands);
                setProductHits(res.products);
                setSearchError('');
                track('search', { search_term: q, results: res.products.length + res.brands.length });
                // Trade rates + stock for the results: approved, logged-in retailers only.
                if (canSeeTrade) loadStock().then((feed) => !cancelled && setProductHits(applyStock(res.products, feed))).catch(() => {});
            } catch {
                if (!cancelled) setSearchError('Search is unavailable right now. Please try again.');
            } finally {
                if (!cancelled) setSearching(false);
            }
        }, SEARCH_DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [searchQuery, canSeeTrade]);

    const brandBySlug = new Map(allBrands.map((b) => [b.slug, b]));
    const initialOf = (name: string) => (/^[a-z]/i.test(name) ? name[0].toUpperCase() : '#');
    const lettersInUse = new Set(allBrands.map((b) => initialOf(b.name)));
    const isSearch = searchQuery.trim().length >= 2;
    const matchedBrands: BrandSummary[] = (brandHits || [])
        .filter((h) => h.slug)
        .map((h) => brandBySlug.get(h.slug) || { slug: h.slug, name: h.name, logo: null, count: 0, updatedAt: '' });
    const gridBrands = letter ? allBrands.filter((b) => initialOf(b.name) === letter) : allBrands;

    return (
        <div className="bg-surface-alt min-h-screen">
            {/* Header + search. It shrinks while a search is active so results start near the top. */}
            <section className={`relative overflow-hidden bg-surface-dark px-4 transition-[padding] duration-base ${isSearch ? 'pt-24 pb-6 md:pt-28 md:pb-8' : 'pt-28 pb-12 md:pt-36 md:pb-16'}`}>
                <div className="absolute top-24 -right-56 w-[640px] h-[640px] bg-brandBlue/15 rounded-full blur-[120px] pointer-events-none" aria-hidden="true"></div>
                <div className="relative z-10 text-center max-w-3xl mx-auto">
                    <h1 className={`font-bold text-white tracking-tight ${isSearch ? 'text-2xl md:text-3xl mb-4' : 'text-3xl md:text-5xl mb-4'}`}>
                        Pharma Brands We Supply <span className="text-blue-300">Across Rajasthan</span>
                    </h1>
                    {!isSearch && (
                        <p className="text-base md:text-lg text-slate-300 mb-7 leading-relaxed">
                            {factText(SITE.counts.brands, 'brand count')} pharmaceutical companies. Search brands, medicines or salts; logged-in retailers also see trade rates and live stock.
                        </p>
                    )}
                    <form role="search" onSubmit={(e) => { e.preventDefault(); resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="relative">
                        <div className="flex items-center bg-white rounded-card shadow-overlay p-1.5 focus-within:ring-2 focus-within:ring-blue-300">
                            <Search className="ml-3 text-slate-500 w-5 h-5 shrink-0" aria-hidden="true" />
                            <input
                                type="search"
                                aria-label="Search brands, products or compositions"
                                className="flex-1 min-w-0 h-12 px-3 text-base text-ink placeholder:text-slate-500 bg-transparent outline-none focus-visible:outline-none"
                                placeholder="Glenmark, Dolo 650 or paracetamol"
                                value={searchQuery}
                                onFocus={() => { loadSearchIndex().catch(() => {}); }}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoComplete="off"
                                enterKeyHint="search"
                            />
                            {searchQuery && (
                                <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="w-11 h-11 flex items-center justify-center rounded-full text-muted hover:bg-slate-100">
                                    <X size={18} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </section>

            <div ref={resultsRef} className="scroll-mt-20 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 md:py-12">
                {isSearch ? (
                    <div aria-live="polite">
                        {/* Brands that match, as a compact row of chips */}
                        {matchedBrands.length > 0 && (
                            <div className="mb-8">
                                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted mb-3">Brands</h2>
                                <ul className="flex flex-wrap gap-2">
                                    {matchedBrands.map((b) => (
                                        <li key={b.slug}>
                                            <Link to={`/wholesale-medicines/pharmaceutical-brands/${b.slug}`} className="inline-flex items-center gap-2 min-h-11 px-3 rounded-control bg-white border border-line hover:border-brandBlue text-sm font-semibold text-ink">
                                                {b.name}
                                                {b.count > 0 && <span className="text-xs font-normal text-muted">{b.count} products</span>}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <h2 className="text-lg md:text-xl font-bold text-ink mb-4 flex items-center gap-3">
                            Medicines
                            <span className="text-sm font-normal text-muted">{searching ? 'Searching…' : `${productHits.length} found`}</span>
                        </h2>

                        {searching && productHits.length === 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" aria-hidden="true">
                                {Array.from({ length: 6 }, (_, i) => (
                                    <div key={i} className="h-[132px] rounded-card border border-line bg-white p-4 space-y-3">
                                        <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
                                        <div className="h-3 w-1/2 rounded bg-slate-100 animate-pulse" />
                                    </div>
                                ))}
                            </div>
                        ) : searchError ? (
                            <p className="text-center py-12 text-danger">{searchError}</p>
                        ) : productHits.length > 0 ? (
                            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {productHits.map((product, idx) => {
                                    const mrp = formatINR(product.mrp);
                                    const rate = formatINR(product.saleRate);
                                    return (
                                        <li key={`${product.productCode}-${idx}`} className="flex flex-col rounded-card border border-line bg-white p-4 shadow-rest">
                                            <div className="flex items-start justify-between gap-3 mb-1">
                                                <h3 className="font-bold text-ink leading-snug">{product.productName}</h3>
                                                {product.brandSlug ? (
                                                    <Link to={`/wholesale-medicines/pharmaceutical-brands/${product.brandSlug}`} className="shrink-0 inline-flex items-center min-h-6 text-xs font-semibold text-brandBlue hover:underline">
                                                        {product.brandName}
                                                    </Link>
                                                ) : (
                                                    <span className="shrink-0 text-xs font-semibold text-muted">{product.brandName}</span>
                                                )}
                                            </div>
                                            {product.composition && <p className="text-xs text-muted mb-2 line-clamp-2">{product.composition}</p>}
                                            <div className="mt-auto pt-3 flex items-center gap-3">
                                                <span className="inline-flex items-center gap-1 text-sm text-muted">
                                                    <Pill size={14} aria-hidden="true" /> {product.packing}
                                                </span>
                                                <span className="ml-auto text-right text-sm tabular-nums">
                                                    {canSeeTrade && rate ? (
                                                        <>
                                                            <span className="font-bold text-teal-800">{rate}</span>
                                                            {mrp && <span className="block text-xs text-muted">MRP {mrp}</span>}
                                                        </>
                                                    ) : (
                                                        <span className="font-semibold text-ink">{mrp ? `MRP ${mrp}` : <span className="font-normal text-muted">MRP on request</span>}</span>
                                                    )}
                                                </span>
                                                <QtyStepper product={product} />
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div className="text-center py-14 bg-white rounded-card border border-dashed border-line">
                                <h3 className="text-lg font-bold text-ink mb-1">No match for "{searchQuery.trim()}"</h3>
                                <p className="text-muted mb-6 text-sm">We may still have it in stock. Ask us and we will check.</p>
                                <button
                                    type="button"
                                    onClick={() => openWhatsApp(`Hi Balaji Pharma, I am looking for "${searchQuery.trim()}". Do you have it?`)}
                                    className="inline-flex items-center gap-2 min-h-12 px-5 rounded-control bg-[#1a7f42] hover:bg-[#166b37] text-white font-semibold"
                                >
                                    <MessageCircle size={18} aria-hidden="true" /> Ask on WhatsApp
                                </button>
                            </div>
                        )}
                        {!canSeeTrade && productHits.length > 0 && (
                            <p className="mt-6 text-sm text-muted">
                                Retailers: <Link to="/login?next=/wholesale-medicines-rajasthan" className="font-semibold text-brandBlue underline">log in for trade price and stock</Link>.
                            </p>
                        )}
                    </div>
                ) : (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-xl md:text-2xl font-bold text-ink">All brands</h2>
                            <span className="text-sm text-muted">{gridBrands.length} {gridBrands.length === 1 ? 'company' : 'companies'}</span>
                        </div>

                        {/* A-Z: one scrollable line that stays under the header */}
                        <nav aria-label="Filter brands by first letter" className="sticky top-14 md:top-16 z-20 -mx-3 sm:mx-0 mb-5 bg-surface-alt/95 backdrop-blur border-b border-line">
                            <div className="flex gap-1 overflow-x-auto px-3 sm:px-0 py-2 [scrollbar-width:thin]">
                                {LETTERS.map((l) => {
                                    const inUse = l === null || lettersInUse.has(l);
                                    return (
                                        <button
                                            key={l ?? 'all'}
                                            type="button"
                                            disabled={!inUse}
                                            aria-pressed={letter === l}
                                            aria-label={l === null ? 'All brands' : l === '#' ? 'Brands starting with a number' : `Brands starting with ${l}`}
                                            onClick={() => setLetter(l)}
                                            className={`flex-none min-w-11 h-11 px-2 rounded-control text-sm font-semibold transition-colors duration-fast ${letter === l ? 'bg-brandBlue text-white' : inUse ? 'bg-white text-ink border border-line hover:border-brandBlue' : 'text-slate-400 cursor-not-allowed'}`}
                                        >
                                            {l ?? 'All'}
                                        </button>
                                    );
                                })}
                            </div>
                        </nav>

                        <ul className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
                            {gridBrands.map((brand) => (
                                <li key={brand.slug}>
                                    <Link
                                        to={`/wholesale-medicines/pharmaceutical-brands/${brand.slug}`}
                                        className="group h-full flex flex-col items-center text-center gap-2 p-2 md:p-4 bg-white rounded-card border border-line hover:border-blue-200 hover:shadow-raised transition-shadow duration-base"
                                    >
                                        <span className="h-10 md:h-14 w-full flex items-center justify-center">
                                            {brand.logo ? (
                                                <img src={brand.logo} alt="" loading="lazy" width="96" height="56" className="max-h-full max-w-full object-contain" />
                                            ) : (
                                                <span className="w-10 h-10 rounded-full bg-brandLight flex items-center justify-center text-lg font-bold text-brandBlue" aria-hidden="true">
                                                    {brand.name.charAt(0)}
                                                </span>
                                            )}
                                        </span>
                                        <span className="text-xs md:text-sm font-semibold text-ink leading-tight group-hover:text-brandBlue">{brand.name}</span>
                                        {brand.count > 0 && <span className="text-xs text-muted">{brand.count} products</span>}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OurBrands;
