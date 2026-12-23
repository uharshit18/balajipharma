import React, { useEffect, useMemo, useState, startTransition } from 'react';
import { useParams, useLocation, useSearchParams, Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { CheckCircle2, Search, ArrowLeft, ChevronLeft, ChevronRight, Lock, Printer, MessageCircle, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { SITE, waLink, formatDateTimeIST } from '../config/site';
import { usePageData } from '../context/PageData';
import { brandViewFromFile, BrandView } from '../utils/brandPage';
import { loadStock, applyStock, StockFeed } from '../utils/stockFeed';
import { useAccount } from '../context/AccountContext';
import { QtyStepper } from '../components/Cart/QtyStepper';
import { formatINR } from '../utils/format';
import NotFound from './NotFound';
import type { BrandFile, SearchProduct } from '../types';

// Long lists (above 200 products) are shown 100 rows at a time.
const PAGINATE_ABOVE = 200;
const PAGE_SIZE = 100;
const SKELETON_ROWS = 8;
// Brands with only a handful of listed products get a "full range on request" note.
const FEW_PRODUCTS = 5;

type SortKey = 'name' | 'mrp';
type Sort = { key: SortKey; dir: 'asc' | 'desc' } | null;

// Order of groups, whatever the sort: in stock (known only to logged-in retailers), then priced, then "On request".
const tier = (p: SearchProduct) => (Number(p.stock) > 0 ? 0 : Number(p.mrp) > 0 ? 1 : 2);

const sortProducts = (list: SearchProduct[], sort: Sort) => {
    const dir = sort?.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
        const t = tier(a) - tier(b);
        if (t || !sort) return t; // stable sort: within a group, keep the list's A-Z order
        if (sort.key === 'name') return a.productName.localeCompare(b.productName) * dir;
        // Products without an MRP always go last.
        const am = Number(a.mrp) || 0;
        const bm = Number(b.mrp) || 0;
        if (!am || !bm) return am ? -1 : bm ? 1 : 0;
        return (am - bm) * dir;
    });
};

const SortHeader: React.FC<{ label: string; k: SortKey; sort: Sort; onSort: (k: SortKey) => void; className?: string; right?: boolean }> = ({ label, k, sort, onSort, className = '', right = false }) => {
    const active = sort?.key === k;
    const Icon = !active ? ArrowUpDown : sort?.dir === 'asc' ? ArrowUp : ArrowDown;
    return (
        <th scope="col" aria-sort={active ? (sort?.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={`p-0 font-semibold text-muted uppercase text-xs tracking-wide ${className}`}>
            <button type="button" onClick={() => onSort(k)} className={`inline-flex items-center gap-1 w-full min-h-11 px-2 md:px-4 uppercase tracking-wide hover:text-ink ${right ? 'justify-end' : ''}`}>
                {label} <Icon size={14} aria-hidden="true" className={active ? 'text-brandBlue' : 'text-slate-400'} />
            </button>
        </th>
    );
};

const BrandPriceList: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    // Pre-rendered pages ship this brand's own (small) data file, so the first render already has the rows.
    const pageData = usePageData();
    const embedded = pageData.brand && pageData.brand.urlSlug === slug ? pageData.brand.file : null;
    const initialView = useMemo(() => (embedded ? brandViewFromFile(embedded) : null), [embedded]);

    const [view, setView] = useState<BrandView | null>(initialView);
    const [error, setError] = useState('');
    const [missing, setMissing] = useState(false);
    // Trade rate + stock arrive from /api/stock after load; until then those columns show "—".
    const [feed, setFeed] = useState<StockFeed | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sort, setSort] = useState<Sort>(null);
    const [page, setPage] = useState(0);
    // Trade rate + stock only for approved, logged-in retailers (Chunk 6).
    const { canSeeTrade, status } = useAccount();
    const location = useLocation();
    const [params] = useSearchParams();

    // ?q= (from the global search) opens the list filtered to that product; applied after hydration.
    useEffect(() => {
        const q = params.get('q');
        if (q) startTransition(() => setSearchTerm(q));
    }, [params]);

    // Navigating inside the app to a brand that was not pre-rendered into this page: fetch only its file.
    useEffect(() => {
        if (!slug || (view && (view.slug === slug || embedded))) return;
        let cancelled = false;
        setView(null);
        setError('');
        setMissing(false);
        fetch(`/data/brands/${encodeURIComponent(slug)}.json`)
            .then((res) => {
                if (res.status === 404) {
                    if (!cancelled) setMissing(true);
                    return null;
                }
                if (!res.ok) throw new Error('Could not load the price list. Please try again.');
                return res.json() as Promise<BrandFile>;
            })
            .then((file) => file && !cancelled && setView(brandViewFromFile(file)))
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

    useEffect(() => setPage(0), [searchTerm, slug, sort]);

    const brandName = view?.brandName || '';
    const products = useMemo(() => (view ? (feed ? applyStock(view.products, feed) : view.products) : []), [view, feed]);
    const term = searchTerm.trim().toLowerCase();
    const filteredProducts = useMemo(
        () => sortProducts(term ? products.filter((p) => p.productName.toLowerCase().includes(term) || p.composition.toLowerCase().includes(term)) : products, sort),
        [products, term, sort],
    );
    const paginate = filteredProducts.length > PAGINATE_ABOVE;
    const pageCount = paginate ? Math.ceil(filteredProducts.length / PAGE_SIZE) : 1;
    const visibleProducts = paginate ? filteredProducts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) : filteredProducts;
    const lastUpdated = [view?.updatedAt, feed?.syncedAt].filter(Boolean).sort().pop() || '';
    const loading = !view && !error;
    const hidePrices = Boolean(view?.hidePrices); // owner's choice: no MRP or rate on this brand's page
    const columns = (canSeeTrade ? 6 : 4) - (hidePrices ? (canSeeTrade ? 2 : 1) : 0);
    const onSort = (k: SortKey) => setSort((s) => (s?.key !== k ? { key: k, dir: 'asc' } : s.dir === 'asc' ? { key: k, dir: 'desc' } : null));

    // Mistyped or removed brand URL: the real 404 page (the server already answers these with status 404).
    if (!slug?.endsWith('-price-list') || missing) return <NotFound />;

    // 12 brands have two working URLs ("...-ltd-price-list" and "...-ltd--price-list"); both point to the main one.
    const canonicalPath = `/wholesale-medicines/pharmaceutical-brands/${view?.slug || slug.replace(/-*price-list$/, '').replace(/^-+|-+$/g, '') + '-price-list'}`;
    const th = 'px-2 md:px-4 py-3 font-semibold text-muted uppercase text-xs tracking-wide';

    return (
        <div className="min-h-screen bg-surface-alt pb-20">
            <SEOHead
                title={`Wholesale ${brandName} Price List Rajasthan - Balaji Pharma`}
                description={view?.seoDescription || `Get the latest ${brandName} medicine price list for retailers in Rajasthan. Bulk discounts on all ${brandName} products.`}
                keywords={view?.seoKeywords}
                canonicalPath={canonicalPath}
                breadcrumbs={[
                    { name: 'Brands', path: '/wholesale-medicines-rajasthan' },
                    { name: brandName, path: canonicalPath },
                ]}
                // Built from the public catalogue only: the trade rate and stock never go into schema or HTML.
                // ItemList of the products on the first page of the table; offers carry the MRP only.
                // Without an MRP it is a plain name: Google rejects a Product that has no offer.
                schema={view ? JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "ItemList",
                    "name": `${brandName} price list`,
                    "numberOfItems": view.products.length,
                    "itemListElement": view.products.slice(0, PAGE_SIZE).map((product, i) => ({
                        "@type": "ListItem",
                        "position": i + 1,
                        ...(product.mrp ? {
                            "item": {
                                "@type": "Product",
                                "name": product.productName,
                                ...(product.packing ? { "size": product.packing } : {}),
                                "brand": { "@type": "Brand", "name": brandName },
                                "offers": {
                                    "@type": "Offer",
                                    "priceCurrency": "INR",
                                    "price": product.mrp,
                                    "seller": { "@type": "Organization", "name": SITE.name }
                                }
                            }
                        } : { "name": product.productName })
                    }))
                }) : undefined}
            />

            {/* Header */}
            <div className="bg-surface-dark text-white pt-28 md:pt-32 pb-20 relative overflow-hidden">
                <div className="absolute top-24 right-0 w-[500px] h-[500px] bg-brandBlue/25 rounded-full blur-[100px] translate-x-1/2" aria-hidden="true"></div>

                <div className="container mx-auto px-4 relative z-10">
                    <Link to="/wholesale-medicines-rajasthan" data-print="hide" className="inline-flex items-center min-h-11 text-slate-300 hover:text-white mb-4 transition-colors">
                        <ArrowLeft size={16} className="mr-2" aria-hidden="true" /> All brands
                    </Link>

                    <div className="flex items-center gap-4 md:gap-6 mb-5">
                        {view?.logo && (
                            <div className="bg-white p-2 md:p-3 rounded-card shadow-raised w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shrink-0">
                                <img src={view.logo} alt={`${brandName} logo`} width="72" height="72" className="max-w-full max-h-full object-contain" />
                            </div>
                        )}
                        <h1 className="text-3xl md:text-5xl font-bold">{brandName} Wholesale Distributor Rajasthan</h1>
                    </div>

                    <p className="max-w-3xl text-base md:text-lg text-slate-300 leading-relaxed mb-5">
                        <strong className="text-white">{brandName} wholesale distributor and stockist</strong> in {SITE.address.city}, serving Jaipur, Jodhpur, Udaipur, Kota, Bhilwara and Ajmer.
                        Genuine medicines at bulk rates across Rajasthan.
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
                        <span>Licensed wholesaler</span>
                        <span aria-hidden="true">·</span>
                        <span>{view ? `${view.products.length} products listed` : ' '}</span>
                        {lastUpdated && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span>Last updated: {formatDateTimeIST(lastUpdated)}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Price list */}
            <div className="container mx-auto px-2 md:px-4 -mt-10 relative z-20">
                <div className="bg-white rounded-card shadow-raised border border-line">
                    {/* Sticky toolbar: search, trade-price access, print */}
                    <div data-print="hide" className="sticky top-14 md:top-16 z-20 bg-white/95 backdrop-blur rounded-t-card border-b border-line px-3 py-3 md:px-4 flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="relative flex-1 sm:max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" aria-hidden="true" />
                            <input
                                type="search"
                                aria-label={`Search ${brandName} products`}
                                placeholder="Search medicines or salts"
                                className="w-full h-11 pl-10 pr-3 bg-surface-alt border border-line rounded-control outline-none focus:ring-2 focus:ring-brandBlue/40 focus:border-brandBlue"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 sm:ml-auto">
                            {canSeeTrade ? (
                                <>
                                    <span className="inline-flex items-center gap-1.5 h-11 px-3 text-sm font-medium text-teal-800 bg-teal-50 rounded-full">
                                        <CheckCircle2 size={16} aria-hidden="true" /> Live stock
                                    </span>
                                    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 h-11 px-3 text-sm font-semibold text-ink border border-line rounded-control hover:border-brandBlue">
                                        <Printer size={16} aria-hidden="true" /> Print / PDF
                                    </button>
                                </>
                            ) : status === 'pending' ? (
                                <Link to="/account" className="inline-flex items-center h-11 px-4 text-sm font-medium text-amber-900 bg-amber-50 rounded-full">
                                    Trade access paused: contact us
                                </Link>
                            ) : (
                                <Link
                                    to={`/login?next=${encodeURIComponent(location.pathname)}`}
                                    className="inline-flex items-center gap-2 h-11 px-4 text-sm font-semibold text-white bg-brandBlue hover:bg-blue-700 rounded-control"
                                >
                                    <Lock size={16} aria-hidden="true" /> {hidePrices ? 'Login for live stock' : 'Login for trade price'}
                                </Link>
                            )}
                        </div>
                    </div>

                    {view?.legacy && (
                        <p className="px-4 py-3 bg-amber-50 border-b border-amber-100 text-sm text-amber-900">
                            These {brandName} products are from our earlier list and are not in our current stock system. Please contact us for availability and rates.
                        </p>
                    )}
                    {hidePrices && (
                        <p className="px-4 py-3 bg-brandLight border-b border-blue-100 text-sm text-blue-950">
                            {brandName} rates are given on request. Add what you need to your order list, or{' '}
                            <a href={waLink(`Hi Balaji Pharma, please share your rates for ${brandName} products.`)} target="_blank" rel="noreferrer" className="font-semibold underline">
                                ask for rates on WhatsApp
                            </a>
                            .
                        </p>
                    )}
                    {view && !view.legacy && view.products.length < FEW_PRODUCTS && (
                        <p className="px-4 py-3 bg-brandLight border-b border-blue-100 text-sm text-blue-950">
                            We list {view.products.length} {brandName} {view.products.length === 1 ? 'product' : 'products'} online right now.{' '}
                            <a href={waLink(`Hi Balaji Pharma, please share your full ${brandName} range and availability.`)} target="_blank" rel="noreferrer" className="font-semibold underline">
                                Ask for the full range on WhatsApp
                            </a>
                            .
                        </p>
                    )}

                    {/* Table: sticky column headers on larger screens; on phones the pack shows under the name */}
                    <div className="relative overflow-x-auto md:overflow-visible">{/* relative: keeps the sr-only header text inside this scroll box, so a wide (logged-in) table never widens the page */}
                        <table className="w-full text-left border-collapse">
                            <caption className="sr-only">{brandName} price list</caption>
                            <thead className="md:sticky md:top-[8.25rem] z-10 bg-surface-alt">
                                <tr className="border-b border-line">
                                    <SortHeader label="Product" k="name" sort={sort} onSort={onSort} className="w-[46%]" />
                                    <th scope="col" className={`${th} hidden md:table-cell w-[14%]`}>Pack</th>
                                    {canSeeTrade && <th scope="col" className={`${th} hidden md:table-cell w-[10%]`}>Stock</th>}
                                    {!hidePrices && <SortHeader label="MRP" k="mrp" sort={sort} onSort={onSort} right className="text-right w-[14%]" />}
                                    {canSeeTrade && !hidePrices && (
                                        <th scope="col" className={`${th} hidden md:table-cell text-right text-brandBlue w-[12%]`}>Net rate</th>
                                    )}
                                    <th scope="col" className={`${th} text-right w-[16%]`} data-print="hide">
                                        <span className="sr-only">Order</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {loading ? (
                                    // Fixed-height placeholder rows: the table does not jump when the data arrives.
                                    Array.from({ length: SKELETON_ROWS }, (_, i) => (
                                        <tr key={i} className="h-14" aria-hidden="true">
                                            {(canSeeTrade ? [60, 30, 25, 25, 25, 30] : [60, 30, 25, 30]).map((w, j) => (
                                                <td key={j} className={`px-3 md:px-4 ${j === 1 ? 'hidden md:table-cell' : ''}`}>
                                                    <div className="h-3 rounded bg-slate-100 animate-pulse" style={{ width: `${w}%` }} />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : error ? (
                                    <tr>
                                        <td colSpan={columns} className="p-12 text-center text-danger font-medium">
                                            {error}
                                        </td>
                                    </tr>
                                ) : visibleProducts.length > 0 ? (
                                    visibleProducts.map((product) => {
                                        const mrp = formatINR(product.mrp);
                                        const rate = formatINR(product.saleRate);
                                        const out = !product.stock || product.stock === '0';
                                        // Phones show the stock under the product name (no Stock column), so the logged-in table fits the screen.
                                        const stock = !product.productCode && !view?.legacy ? (
                                            <span className="text-xs text-muted">Ask for availability</span>
                                        ) : !feed ? (
                                            <span className="text-sm text-slate-400">—</span>
                                        ) : (
                                            <span className={`inline-block text-xs px-2 py-1 rounded-control font-medium whitespace-nowrap ${out ? 'bg-red-50 text-red-700' : 'bg-teal-50 text-teal-800'}`}>
                                                {out ? 'Out of stock' : `${product.stock} in stock`}
                                            </span>
                                        );
                                        return (
                                            <tr key={product.productCode || product.productName} className="hover:bg-brandLight/60 transition-colors">
                                                <td className="px-2 md:px-4 py-2.5 align-middle">
                                                    <div className="font-semibold text-ink text-sm md:text-base leading-snug [overflow-wrap:anywhere]">{product.productName}</div>
                                                    <div className="text-xs text-muted mt-0.5 leading-snug [overflow-wrap:anywhere]">
                                                        <span className="md:hidden">{product.packing}{product.composition ? ' · ' : ''}</span>
                                                        {product.composition}
                                                    </div>
                                                    {canSeeTrade && <div className="md:hidden mt-1">{stock}</div>}
                                                </td>
                                                <td className="px-3 md:px-4 py-2.5 align-middle hidden md:table-cell text-sm text-muted whitespace-nowrap">{product.packing}</td>
                                                {canSeeTrade && <td className="px-3 md:px-4 py-2.5 align-middle hidden md:table-cell">{stock}</td>}
                                                {!hidePrices && (
                                                    <td className="px-1.5 md:px-4 py-2.5 align-middle text-right text-sm tabular-nums whitespace-nowrap">
                                                        {mrp ? <span className="font-semibold text-ink">{mrp}</span> : <span className="text-muted">On request</span>}
                                                        {/* Phones: the trade rate sits under the MRP (no separate column), so the row fits the screen. */}
                                                        {canSeeTrade && (
                                                            <div className="md:hidden mt-0.5 text-xs font-bold text-teal-800" data-trade-rate>
                                                                Rate {rate || '—'}
                                                            </div>
                                                        )}
                                                    </td>
                                                )}
                                                {canSeeTrade && !hidePrices && (
                                                    <td className="px-2 md:px-4 py-2.5 align-middle text-right text-sm md:text-base font-bold text-teal-800 tabular-nums whitespace-nowrap hidden md:table-cell" data-trade-rate>
                                                        {rate || <span className="font-normal text-muted">—</span>}
                                                    </td>
                                                )}
                                                <td className="pl-1 pr-1.5 md:px-4 py-2 align-middle text-right" data-print="hide">
                                                    <QtyStepper product={product} />
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={columns} className="p-12 text-center text-muted">
                                            {searchTerm ? `No products found matching "${searchTerm}"` : 'No products listed for this brand yet.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {paginate && (
                        <nav data-print="hide" className="flex items-center justify-between gap-4 p-3 md:p-4 border-t border-line text-sm text-muted" aria-label="Price list pages">
                            <span className="tabular-nums">
                                {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filteredProducts.length)} of {filteredProducts.length} products
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                                    disabled={page === 0}
                                    aria-label="Previous page"
                                    className="w-11 h-11 flex items-center justify-center rounded-control border border-line disabled:opacity-40"
                                >
                                    <ChevronLeft size={18} aria-hidden="true" />
                                </button>
                                <span>Page {page + 1} of {pageCount}</span>
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                                    disabled={page >= pageCount - 1}
                                    aria-label="Next page"
                                    className="w-11 h-11 flex items-center justify-center rounded-control border border-line disabled:opacity-40"
                                >
                                    <ChevronRight size={18} aria-hidden="true" />
                                </button>
                            </div>
                        </nav>
                    )}
                </div>

                {/* Unique copy for this brand (content/brands/<slug>.md). Nothing is shown until the owner writes it. */}
                {view && view.about.length > 0 && (
                    <section aria-labelledby="about-brand" className="mt-12 max-w-3xl px-2">
                        <h2 id="about-brand" className="text-2xl font-bold text-ink mb-4">About {brandName}</h2>
                        {view.about.map((para, i) => (
                            <p key={i} className="text-muted leading-relaxed mb-4">{para}</p>
                        ))}
                    </section>
                )}

                {/* CTA */}
                <div data-print="hide" className="mt-12 mx-2 md:mx-0 flex flex-col md:flex-row md:items-center gap-4 justify-between bg-white rounded-card p-6 md:p-8 border border-line mb-12">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-ink mb-1">Ordering {brandName} in bulk?</h2>
                        <p className="text-muted">Same-day billing and dispatch on wholesale orders.</p>
                    </div>
                    <a
                        href={waLink(`Hi Balaji Pharma, I want to order ${brandName} products.`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-[#1a7f42] text-white font-semibold min-h-12 px-6 rounded-control hover:bg-[#166b37] transition-colors"
                    >
                        <MessageCircle size={20} aria-hidden="true" /> Order on WhatsApp
                    </a>
                </div>
            </div>
        </div>
    );
};

export default BrandPriceList;
