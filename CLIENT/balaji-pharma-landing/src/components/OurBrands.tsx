
import React, { useState, useEffect, startTransition } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Pill } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAccount } from "../context/AccountContext";
import { usePageData } from "../context/PageData";
import { SITE, factText, openWhatsApp } from "../config/site";
import { loadSearchIndex, searchCatalog, BrandHit } from "../utils/catalogSearch";
import { loadStock, applyStock } from "../utils/stockFeed";
import type { BrandSummary, SearchProduct } from "../types";
import { Card } from "./UI/Card";
import { Button } from "./UI/Button";

// Inline editable quantity input component
const QuantityInput: React.FC<{ productName: string; quantity: number }> = ({ productName, quantity }) => {
    const { setQuantity } = useCart();
    const [localQty, setLocalQty] = useState(String(quantity));

    useEffect(() => {
        setLocalQty(String(quantity));
    }, [quantity]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (val === '' || /^\d+$/.test(val)) {
            setLocalQty(val);
        }
    };

    const handleBlur = () => {
        const parsed = parseInt(localQty, 10);
        if (!parsed || parsed < 1) {
            setQuantity(productName, 1);
            setLocalQty('1');
        } else {
            setQuantity(productName, parsed);
            setLocalQty(String(parsed));
        }
    };

    return (
        <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={localQty}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            onFocus={(e) => e.target.select()}
            className="w-12 h-8 text-sm font-bold text-slate-900 text-center bg-white border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-brandBlue/50 focus:border-brandBlue transition-all appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
    );
};
import { Section } from "./UI/Section";

const SEARCH_DELAY_MS = 250;

const OurBrands: React.FC = () => {
    // Pre-rendered page ships the brand list, so brand links are in the HTML before scripts run.
    const { catalog } = usePageData();
    const [allBrands, setAllBrands] = useState<BrandSummary[]>(catalog ? catalog.brands : []);
    // ?q= opens the page with a search (the WebSite SearchAction in the site schema points here).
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
    const { items, addItem, updateQuantity } = useCart();
    const { canSeeTrade } = useAccount();

    // Client-side navigation to this page: load the brand list (small) if it was not pre-rendered in.
    useEffect(() => {
        if (allBrands.length) return;
        fetch('/data/brands/index.json').then((r) => r.json()).then(setAllBrands).catch(() => setAllBrands([]));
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
    const shownBrands: BrandSummary[] = brandHits
        ? brandHits.map((h) => brandBySlug.get(h.slug) || { slug: h.slug, name: h.name, logo: null, count: 0, updatedAt: '' })
        : letter
            ? allBrands.filter((b) => initialOf(b.name) === letter)
            : allBrands;
    const isSearch = brandHits !== null || searching;

    const formatPrice = (price: string | number | null | undefined) => {
        if (!price || price === '0' || price === 0 || price === '') return '—';
        return `₹${price}`;
    };

    const handleWhatsAppInquiry = (product: SearchProduct) => {
        const message = `Hi Balaji Pharma, I am interested in:\n\n*Product:* ${product.productName}\n*Brand:* ${product.brandName}\n*Packing:* ${product.packing}\n\nPlease share availability and rate.`;
        openWhatsApp(message);
    };

    return (
        <div className="bg-slate-50 min-h-screen font-sans">
            {/* Header / Search Section */}
            <Section background="dark" className="relative overflow-hidden !pt-40 !pb-24">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-brandBlue/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="relative z-10 text-center max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
                        Pharma Brands We Supply <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">Across Rajasthan</span>
                    </h1>
                    <p className="text-lg text-slate-400 mb-10 leading-relaxed max-w-2xl mx-auto">
                        Instant access to {factText(SITE.counts.brands, 'brand count')} top pharmaceutical companies. <br className="hidden md:block" /> Search brands or products; approved retailers also see trade rates and live stock.
                    </p>

                    <div className="max-w-2xl mx-auto relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/50 to-cyan-500/50 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                        <div className="relative bg-white rounded-xl shadow-2xl flex items-center p-2">
                            <Search className="ml-4 text-slate-400 w-5 h-5" />
                            <input
                                type="search"
                                aria-label="Search brands, products or compositions"
                                className="w-full p-4 text-lg outline-none text-slate-800 placeholder:text-slate-400 bg-transparent"
                                placeholder="Search 'Glenmark', 'Dolo 650' or 'paracetamol'..."
                                value={searchQuery}
                                onFocus={() => { loadSearchIndex().catch(() => {}); }}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </Section>

            <Section background="light">
                {(

                    <div className="space-y-16">
                        {/* BRANDS GRID - Show if there are brand matches */}
                        {shownBrands.length > 0 && (
                            <div>
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-2xl font-bold text-slate-800">
                                        {brandHits ? "Brand Matches" : "Available Brands"}
                                    </h2>
                                    <span className="text-sm font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                                        {shownBrands.length} {shownBrands.length === 1 ? 'Company' : 'Companies'}
                                    </span>
                                </div>
                                {!brandHits && (
                                    <nav aria-label="Filter brands by first letter" className="mb-8 flex flex-wrap gap-1">
                                        {[null, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('')].map((l) => {
                                            const inUse = l === null || lettersInUse.has(l);
                                            return (
                                                <button
                                                    key={l ?? 'all'}
                                                    type="button"
                                                    disabled={!inUse}
                                                    aria-pressed={letter === l}
                                                    onClick={() => setLetter(l)}
                                                    className={`min-w-12 h-12 px-3 rounded-lg text-sm font-semibold border transition-colors ${letter === l ? 'bg-brandBlue text-white border-brandBlue' : inUse ? 'bg-white text-slate-700 border-slate-200 hover:border-brandBlue' : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'}`}
                                                >
                                                    {l ?? 'All'}
                                                </button>
                                            );
                                        })}
                                    </nav>
                                )}
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                    {shownBrands.map((brand) => (
                                        <Link
                                            key={brand.slug}
                                            to={`/wholesale-medicines/pharmaceutical-brands/${brand.slug}`}
                                            className="block h-full"
                                        >
                                            <Card className="h-full flex flex-col items-center justify-between !p-5 group cursor-pointer border-slate-200">
                                                <div className="h-16 w-full flex items-center justify-center mb-4">
                                                    {brand.logo ? (
                                                        <img
                                                            src={brand.logo}
                                                            alt={`${brand.name} logo`}
                                                            loading="lazy"
                                                            width="96"
                                                            height="64"
                                                            className="max-h-full max-w-full object-contain filter grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-400 group-hover:bg-blue-50 group-hover:text-brandBlue transition-colors">
                                                            {brand.name.charAt(0)}
                                                        </div>
                                                    )}
                                                </div>
                                                <h3 className="text-sm font-bold text-slate-700 text-center w-full group-hover:text-brandBlue transition-colors">
                                                    {brand.name}
                                                </h3>
                                                {brand.count > 0 && (
                                                    <p className="mt-1 text-xs text-slate-500">{brand.count} products</p>
                                                )}
                                            </Card>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* PRODUCT RESULTS */}
                        {isSearch && (
                            <div className="animate-fade-in-up">
                                <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                                    Search Results
                                    <span className="text-sm font-normal text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">
                                        {searching ? 'Searching…' : `${productHits.length} Items Found`}
                                    </span>
                                </h2>

                                {searching ? (
                                    // Fixed-height placeholder cards while the index loads / the search runs.
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
                                        {Array.from({ length: 6 }, (_, i) => (
                                            <div key={i} className="h-[196px] rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                                                <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
                                                <div className="h-3 w-1/2 rounded bg-slate-100 animate-pulse" />
                                                <div className="h-12 rounded bg-slate-50 animate-pulse" />
                                            </div>
                                        ))}
                                    </div>
                                ) : searchError ? (
                                    <p className="text-center py-12 text-red-500">{searchError}</p>
                                ) : productHits.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {productHits.map((product, idx) => (
                                            <Card key={`${product.productCode}-${idx}`} className="!p-4 border-slate-200 hover:border-blue-300">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h3 className="font-bold text-slate-900 line-clamp-1 text-lg mb-1">{product.productName}</h3>
                                                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{product.composition}</p>
                                                    </div>
                                                    <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 uppercase tracking-wider">{product.brandName}</span>
                                                </div>

                                                <div className="flex items-center gap-4 text-sm mt-4 mb-6 p-3 bg-slate-50 rounded-lg">
                                                    <div className="flex items-center gap-1 text-slate-600">
                                                        <Pill size={14} className="text-slate-400" /> {product.packing}
                                                    </div>
                                                    {canSeeTrade ? (
                                                        <div className="ml-auto font-semibold text-slate-900 text-base">
                                                            {formatPrice(product.saleRate)} <span className="text-xs font-medium text-slate-400 line-through ml-1">{formatPrice(product.mrp)}</span>
                                                        </div>
                                                    ) : (
                                                        <div className="ml-auto text-right">
                                                            <div className="font-semibold text-slate-900">MRP {formatPrice(product.mrp)}</div>
                                                            <Link to="/login?next=/wholesale-medicines-rajasthan" className="text-xs font-semibold text-brandBlue underline">Login for trade price</Link>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex gap-3">
                                                    <div className="flex gap-2 w-full">
                                                        {(() => {
                                                            const inCart = items.find(i => i.productName === product.productName);
                                                            return inCart ? (
                                                                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-1 w-full">
                                                                    <button
                                                                        onClick={() => updateQuantity(product.productName, -1)}
                                                                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                                    >
                                                                        -
                                                                    </button>
                                                                    <QuantityInput productName={product.productName} quantity={inCart.quantity} />
                                                                    <button
                                                                        onClick={() => updateQuantity(product.productName, 1)}
                                                                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                                    >
                                                                        +
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <Button
                                                                    variant="primary"
                                                                    fullWidth
                                                                    size="sm"
                                                                    onClick={() => addItem(product)}
                                                                    className="!bg-brandBlue !shadow-lg hover:!bg-blue-700"
                                                                >
                                                                    Add to Cart
                                                                </Button>
                                                            );
                                                        })()}
                                                    </div>
                                                    {product.brandSlug && (
                                                    <Link to={`/wholesale-medicines/pharmaceutical-brands/${product.brandSlug}`} className="flex-1">
                                                        <Button variant="secondary" fullWidth size="sm">
                                                            Pricelist
                                                        </Button>
                                                    </Link>
                                                    )}
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 border-dashed">
                                        <div className="inline-flex p-4 bg-slate-50 rounded-full mb-4">
                                            <Search className="text-slate-400" size={24} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-1">No matches found</h3>
                                        <p className="text-slate-500 mb-6 text-sm">We might still have it in offline stock.</p>
                                        <Button
                                            onClick={() => {
                                                const message = `Hi Balaji Pharma, I am looking for "${searchQuery}". Do you have it?`;
                                                openWhatsApp(message);
                                            }}
                                            className="!bg-[#1a7f42]"
                                        >
                                            Ask on WhatsApp
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </Section>
        </div>
    );
};

export default OurBrands;