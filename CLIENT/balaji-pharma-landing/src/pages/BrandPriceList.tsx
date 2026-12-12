import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Phone, CheckCircle2, Search, ArrowLeft, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE, waLink, absoluteUrl, formatDateTimeIST, LANDLINE, MOBILE } from '../config/site';
import { usePageData } from '../context/PageData';
import { brandViewFromFile, BrandView } from '../utils/brandPage';
import { loadStock, applyStock, StockFeed } from '../utils/stockFeed';
import { useCart } from '../context/CartContext';
import { useAccount } from '../context/AccountContext';
import { Button } from '../components/UI/Button';
import type { BrandFile } from '../types';

// Inline editable quantity input component for price list table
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
            className="w-12 h-6 text-sm font-bold text-slate-900 text-center bg-white border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-brandBlue/50 focus:border-brandBlue transition-all appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
    );
};

// Helper for price display
const formatPrice = (price: string | number | null | undefined) => {
    if (!price || price === '0' || price === 0 || price === '' || price === '0.00' || price === '0.0') return '—';
    return `₹${price}`;
};

// Long lists (above 200 products) are shown 100 rows at a time.
const PAGINATE_ABOVE = 200;
const PAGE_SIZE = 100;
const SKELETON_ROWS = 8;

const BrandPriceList: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    // Pre-rendered pages ship this brand's own (small) data file, so the first render already has the rows.
    const pageData = usePageData();
    const embedded = pageData.brand && pageData.brand.urlSlug === slug ? pageData.brand.file : null;
    const initialView = useMemo(() => (embedded ? brandViewFromFile(embedded) : null), [embedded]);

    const [view, setView] = useState<BrandView | null>(initialView);
    const [error, setError] = useState('');
    // Trade rate + stock arrive from /api/stock after load; until then those columns show "—".
    const [feed, setFeed] = useState<StockFeed | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const { items, addItem, updateQuantity } = useCart();
    // Trade rate + stock only for approved, logged-in retailers (Chunk 6).
    const { canSeeTrade, status } = useAccount();
    const location = useLocation();

    // Navigating inside the app to a brand that was not pre-rendered into this page: fetch only its file.
    useEffect(() => {
        if (!slug || (view && (view.slug === slug || embedded))) return;
        let cancelled = false;
        setView(null);
        setError('');
        fetch(`/data/brands/${encodeURIComponent(slug)}.json`)
            .then((res) => {
                if (!res.ok) throw new Error(res.status === 404 ? 'This brand page was not found.' : 'Could not load the price list. Please try again.');
                return res.json() as Promise<BrandFile>;
            })
            .then((file) => !cancelled && setView(brandViewFromFile(file)))
            .catch((err) => !cancelled && setError(err.message));
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    // Live trade rate + stock for this brand only.
    useEffect(() => {
        setFeed(null);
        if (!view || view.legacy || !canSeeTrade) return; // legacy brands are not in the CRM: keep "—"
        let cancelled = false;
        loadStock(view.slug)
            .then((f) => !cancelled && setFeed(f))
            .catch(() => !cancelled && setFeed(null)); // feed unavailable: keep "—" rather than claim out of stock
        return () => {
            cancelled = true;
        };
    }, [view, canSeeTrade]);

    useEffect(() => setPage(0), [searchTerm, slug]);

    const brandName = view?.brandName || '';
    const products = useMemo(() => (view ? (feed ? applyStock(view.products, feed) : view.products) : []), [view, feed]);
    const term = searchTerm.trim().toLowerCase();
    const filteredProducts = useMemo(
        () => (term ? products.filter((p) => p.productName.toLowerCase().includes(term) || p.composition.toLowerCase().includes(term)) : products),
        [products, term],
    );
    const paginate = filteredProducts.length > PAGINATE_ABOVE;
    const pageCount = paginate ? Math.ceil(filteredProducts.length / PAGE_SIZE) : 1;
    const visibleProducts = paginate ? filteredProducts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) : filteredProducts;
    const lastUpdated = [view?.updatedAt, feed?.syncedAt].filter(Boolean).sort().pop() || '';
    const loading = !view && !error;
    const columns = canSeeTrade ? 6 : 4;

    if (!slug?.endsWith('-price-list')) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800">Page Not Found</h2>
                    <Link to="/" className="text-brandBlue hover:underline mt-4 block">Return Home</Link>
                </div>
            </div>
        );
    }

    // 12 brands have two working URLs ("...-ltd-price-list" and "...-ltd--price-list"); both point to the main one.
    const canonicalPath = `/wholesale-medicines/pharmaceutical-brands/${view?.slug || slug.replace(/-*price-list$/, '').replace(/^-+|-+$/g, '') + '-price-list'}`;

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <SEOHead
                title={`Wholesale ${brandName} Price List Rajasthan - Balaji Pharma`}
                description={view?.seoDescription || `Get the latest ${brandName} medicine price list for retailers in Rajasthan. Bulk discounts on all ${brandName} products.`}
                keywords={view?.seoKeywords}
                canonicalPath={canonicalPath}
                schema={JSON.stringify([
                    {
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        "itemListElement": [
                            {
                                "@type": "ListItem",
                                "position": 1,
                                "name": "Home",
                                "item": absoluteUrl('/')
                            },
                            {
                                "@type": "ListItem",
                                "position": 2,
                                "name": "Brands",
                                "item": absoluteUrl('/wholesale-medicines-rajasthan')
                            },
                            {
                                "@type": "ListItem",
                                "position": 3,
                                "name": brandName,
                                "item": absoluteUrl(canonicalPath)
                            }
                        ]
                    },
                    {
                        "@context": "https://schema.org",
                        "@type": "WholesaleStore",
                        "name": `Balaji Pharma - ${brandName} Distributor`,
                        "description": `Authorized wholesale stockist for ${brandName} medicines in Rajasthan. Serving Jaipur, Jodhpur, Udaipur.`,
                        "image": view?.logo ? absoluteUrl(view.logo) : undefined,
                        "telephone": LANDLINE || MOBILE || undefined,
                        "address": {
                            "@type": "PostalAddress",
                            "addressLocality": SITE.address.city,
                            "addressRegion": SITE.address.region,
                            "postalCode": SITE.address.postalCode || undefined,
                            "addressCountry": SITE.address.country
                        },
                        "priceRange": "₹₹"
                    },
                    // Built from the public catalogue only: the trade rate and stock never go into schema or HTML.
                    ...(view?.products || []).slice(0, 10).map(product => ({
                        "@context": "https://schema.org",
                        "@type": "Product",
                        "name": product.productName,
                        "brand": {
                            "@type": "Brand",
                            "name": brandName
                        },
                        ...(product.mrp ? {
                            "offers": {
                                "@type": "Offer",
                                "priceCurrency": "INR",
                                "price": product.mrp,
                                "seller": {
                                    "@type": "WholesaleStore",
                                    "name": "Balaji Pharma"
                                }
                            }
                        } : {})
                    }))
                ])}
            />


            {/* Premium Header */}
            <div className="bg-slate-900 text-white pt-32 pb-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brandBlue/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>

                <div className="container mx-auto px-4 relative z-10">
                    <Link to="/wholesale-medicines-rajasthan" className="inline-flex items-center text-slate-400 hover:text-white mb-6 transition-colors">
                        <ArrowLeft size={16} className="mr-2" /> Back to All Brands
                    </Link>

                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-6">
                        {view?.logo && (
                            <div className="bg-white p-3 rounded-xl shadow-lg w-24 h-24 flex items-center justify-center shrink-0">
                                <img
                                    src={view.logo}
                                    alt={`${brandName} logo`}
                                    width="72"
                                    height="72"
                                    className="max-w-full max-h-full object-contain"
                                />
                            </div>
                        )}
                        <h1 className="text-4xl md:text-5xl font-bold">{brandName} Wholesale Distributor Rajasthan</h1>
                    </div>


                    {/* Rich Content for SEO */}
                    <div className="max-w-4xl text-lg text-slate-300 leading-relaxed mb-8">
                        <p>
                            Authorized <strong className="text-white">{brandName} Wholesale Distributor & Stockist</strong> serving <span className="text-brandBlue font-semibold">Jaipur, Jodhpur, Udaipur, Kota, Bhilwara, & Ajmer</span>.
                            Get the complete range of genuine medicines at best bulk rates across Rajasthan.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-400">
                        <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">Authorised Stockist</span>
                        <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">100% Genuine</span>
                        <span className="bg-slate-800 px-3 py-1 rounded-full border border-slate-700">Latest Batch</span>
                    </div>
                    <p className="mt-4 text-sm text-slate-400 min-h-[1.25rem]">
                        {lastUpdated && <>Last updated: {formatDateTimeIST(lastUpdated)}</>}
                    </p>
                </div>
            </div>

            {/* Content Container */}
            <div className="container mx-auto px-4 -mt-16 relative z-20">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
                    {/* Toolbar */}
                    <div className="p-6 border-b border-gray-100 bg-white flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                aria-label={`Search ${brandName} products`}
                                placeholder={`Search ${brandName} products...`}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brandBlue/50 transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {canSeeTrade ? (
                            <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-full">
                                <CheckCircle2 size={16} /> Live Stock Status
                            </div>
                        ) : status === 'pending' ? (
                            <Link to="/account" className="flex items-center h-12 px-4 text-sm font-medium text-amber-800 bg-amber-50 rounded-full">
                                Account awaiting approval
                            </Link>
                        ) : (
                            <Link
                                to={`/login?next=${encodeURIComponent(location.pathname)}`}
                                className="flex items-center gap-2 h-12 px-5 text-sm font-semibold text-white bg-brandBlue rounded-full shadow"
                            >
                                <Lock size={16} /> Login for trade price
                            </Link>
                        )}
                    </div>

                    {view?.legacy && (
                        <p className="px-6 py-4 bg-amber-50 border-b border-amber-100 text-sm text-amber-800">
                            These {brandName} products are from our earlier list and are not in our current stock system. Please contact us for availability and rates.
                        </p>
                    )}

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider w-[35%]">Product Name</th>
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider w-[15%]">Packing</th>
                                    {canSeeTrade && <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider w-[10%]">Stock</th>}
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider text-right w-[15%]">MRP</th>
                                    {canSeeTrade && <th className="p-3 md:p-5 font-semibold text-brandBlue uppercase text-[10px] md:text-xs tracking-wider text-right w-[15%]">Net Rate</th>}
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider text-center w-[20%]">Order</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    // Fixed-height placeholder rows: the table does not jump when the data arrives.
                                    Array.from({ length: SKELETON_ROWS }, (_, i) => (
                                        <tr key={i} className="h-16" aria-hidden="true">
                                            {(canSeeTrade ? [60, 30, 25, 25, 25, 30] : [60, 30, 25, 30]).map((w, j) => (
                                                <td key={j} className="p-2 md:p-5">
                                                    <div className="h-3 rounded bg-slate-100 animate-pulse" style={{ width: `${w}%` }} />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : error ? (
                                    <tr>
                                        <td colSpan={columns} className="p-12 text-center text-red-500 font-medium">
                                            {error}
                                        </td>
                                    </tr>
                                ) : visibleProducts.length > 0 ? (
                                    visibleProducts.map((product) => (
                                        <tr key={product.productCode || product.productName} className="hover:bg-blue-50/50 transition-colors group">
                                            <td className="p-2 md:p-5 align-top">
                                                <div className="font-bold text-slate-800 text-xs md:text-base group-hover:text-brandBlue transition-colors whitespace-normal break-words">{product.productName}</div>
                                                <div className="text-[10px] md:text-xs text-slate-500 mt-0.5 md:mt-1">{product.composition}</div>
                                            </td>
                                            <td className="p-2 md:p-5 align-top">
                                                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border border-slate-200 whitespace-nowrap">
                                                    {product.packing}
                                                </span>
                                            </td>
                                            {canSeeTrade && <td className="p-2 md:p-5 align-top">
                                                {!feed ? (
                                                    <span className="inline-block text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border whitespace-nowrap font-medium bg-slate-50 text-slate-400 border-slate-200">—</span>
                                                ) : (
                                                <span className={`inline-block text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border whitespace-nowrap font-medium ${!product.stock || product.stock === '0'
                                                    ? 'bg-red-50 text-red-600 border-red-100'
                                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                    }`}>
                                                    {!product.stock || product.stock === '0' ? 'Out of Stock' : `${product.stock} Qty`}
                                                </span>
                                                )}
                                            </td>}
                                            <td className="p-2 md:p-5 text-right text-slate-600 font-bold text-xs md:text-sm align-top">{formatPrice(product.mrp)}</td>
                                            {canSeeTrade && <td className="p-2 md:p-5 text-right font-bold text-emerald-600 text-sm md:text-lg align-top">{formatPrice(product.saleRate)}</td>}
                                            <td className="p-2 md:p-5 align-top text-center">
                                                {(() => {
                                                    const cartItem = items.find(i => i.productName === product.productName);
                                                    return cartItem ? (
                                                        <div className="flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 rounded-lg p-1 min-w-[100px] mx-auto">
                                                            <button
                                                                onClick={() => updateQuantity(product.productName, -1)}
                                                                aria-label={`One less ${product.productName}`}
                                                                className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                            >
                                                                -
                                                            </button>
                                                            <QuantityInput productName={product.productName} quantity={cartItem.quantity} />
                                                            <button
                                                                onClick={() => updateQuantity(product.productName, 1)}
                                                                aria-label={`One more ${product.productName}`}
                                                                className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => addItem(product)}
                                                            className="!px-4 !py-1 !text-xs"
                                                        >
                                                            Add
                                                        </Button>
                                                    );
                                                })()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={columns} className="p-12 text-center text-slate-400">
                                            {searchTerm ? `No products found matching "${searchTerm}"` : 'No products listed for this brand yet.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {paginate && (
                        <nav className="flex items-center justify-between gap-4 p-4 border-t border-slate-100 text-sm text-slate-600" aria-label="Price list pages">
                            <span>
                                {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filteredProducts.length)} of {filteredProducts.length} products
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                                    disabled={page === 0}
                                    aria-label="Previous page"
                                    className="min-w-12 h-12 px-3 flex items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <span>Page {page + 1} of {pageCount}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                                    disabled={page >= pageCount - 1}
                                    aria-label="Next page"
                                    className="min-w-12 h-12 px-3 flex items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </nav>
                    )}
                </div>

                {/* CTA */}
                <div className="mt-12 text-center bg-brandBlue/5 rounded-2xl p-8 border border-brandBlue/10 mb-12">
                    <h3 className="text-2xl font-bold text-blue-900 mb-2">Want to order {brandName} medicines in bulk?</h3>
                    <p className="text-slate-600 mb-6">We provide same-day billing and dispatch for all major wholesale orders.</p>
                    <a
                        href={waLink(`Hi Balaji Pharma, I want to order ${brandName} products.`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#25D366] text-white font-bold px-8 py-4 rounded-xl shadow-lg hover:bg-[#20bd5a] hover:shadow-green-500/30 transition-all transform hover:-translate-y-1"
                    >
                        <Phone size={20} /> Order on WhatsApp
                    </a>
                </div>
            </div>
        </div>
    );
};

export default BrandPriceList;
