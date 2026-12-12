import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Phone, CheckCircle2, Search, ArrowLeft, Loader2, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { searchService } from '../utils/searchService';
import { SITE, waLink, absoluteUrl, formatDateTimeIST, LANDLINE, MOBILE } from '../config/site';
import { getBrandData } from '../data/mockData';
import { usePageData } from '../context/PageData';
import { resolveBrandPage } from '../utils/brandPage';
import { useCart } from '../context/CartContext';
import { Button } from '../components/UI/Button';
import logoMap from '../data/logoMap.json';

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

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

interface Product {
    productName: string;
    composition: string;
    packing: string;
    mrp: string;
    saleRate: string;
    division: string;
    sku?: string;
    strength?: string;
    stock?: string;
}

// Helper for price display
const formatPrice = (price: string | number | null | undefined) => {
    if (!price || price === '0' || price === 0 || price === '' || price === '0.00' || price === '0.0') return '—';
    return `₹${price}`;
};

const BrandPriceList: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    // Pre-rendered pages ship this brand's data, so the first render (server and browser) has the table rows.
    const pageData = usePageData();
    const initial = pageData.brand && pageData.brand.slug === slug ? pageData.brand : null;
    const [products, setProducts] = useState<Product[]>(initial ? initial.products : []);
    const { items, addItem, updateQuantity } = useCart();
    const [brandName, setBrandName] = useState(initial ? initial.brandName : '');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(!initial);
    const [error, setError] = useState(initial?.error || '');
    const [seoDescription, setSeoDescription] = useState(initial ? initial.seoDescription : '');
    const [seoKeywords, setSeoKeywords] = useState(initial ? initial.seoKeywords : '');
    // Stock arrives from the live stock feed after load; until then the column shows "—".
    const [stockLoaded, setStockLoaded] = useState(false);
    // When the catalogue (or, once loaded, the live rate/stock feed) was last updated.
    const [lastUpdated, setLastUpdated] = useState(initial?.updatedAt || '');
    const [legacy, setLegacy] = useState(Boolean(initial?.legacy));

    useEffect(() => {
        const fetchData = async () => {
            if (!slug) return;

            const hasInitial = pageData.brand && pageData.brand.slug === slug;
            if (!hasInitial) setLoading(true);
            setError('');

            try {
                // Initialize search service to ensure data is loaded (also refreshes stock)
                await searchService.initIndex();

                const view = resolveBrandPage(slug, {
                    bySlug: (s) => searchService.getProductsByBrand(s),
                    byCompany: (name) => searchService.getProductsByCompanyName(name),
                    brands: searchService.getAllBrands(),
                });
                if (!view) throw new Error("Brand not found in live data");

                setBrandName(view.brandName);
                setLegacy(Boolean(view.legacy));
                const synced = searchService.stockSyncedAt;
                setStockLoaded(Boolean(synced)); // feed unavailable: keep "—" rather than claim out of stock
                setLastUpdated([view.updatedAt, synced].filter(Boolean).sort().pop() || '');
                if (view.error) {
                    setError(view.error);
                } else {
                    setProducts(view.products);
                    setSeoDescription(view.seoDescription);
                    setSeoKeywords(view.seoKeywords);
                }
            } catch (err: any) {
                console.warn("Live data load failed, switching to mock data.", err);

                // Fallback to mock data
                const cleanSlug = slug.replace('-price-list', '');
                const readableName = cleanSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                setBrandName(readableName);

                const mockProducts = getBrandData(cleanSlug);
                if (mockProducts.length > 0) {
                    const mappedProducts = mockProducts.map(p => ({
                        productName: p.product_name,
                        composition: p.strength,
                        packing: p.pack,
                        mrp: p.mrp.toString(),
                        saleRate: p.wholesale_price.toString(),
                        division: p.brand_name
                    }));
                    setProducts(mappedProducts);
                    setStockLoaded(true);

                    // Mock SEO Logic
                    const topProducts = mappedProducts.slice(0, 6);
                    const productNames = topProducts.map(p => p.productName).join(', ');
                    setSeoDescription(`Authorized stockist and wholesale supplier of ${readableName} medicines in Rajasthan. We supply ${productNames} and more at best rates.`);
                } else {
                    setError("Could not load price list. Please try again later.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);



    const getBrandLogo = (slug: string) => {
        if (!slug) return null;
        const cleanSlug = slug.replace('-price-list', '');
        // Try exact match, or snake_case match; map has both
        const logoFile = (logoMap as any)[cleanSlug];
        return logoFile ? `/brands/${logoFile}` : null;
    };

    const brandLogoUrl = getBrandLogo(slug || '');


    const filteredProducts = products.filter(p =>
        (p.productName && p.productName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.composition && p.composition.toLowerCase().includes(searchTerm.toLowerCase()))
    );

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

    // 12 brands have two working URLs ("...-ltd-price-list" and "...-ltd--price-list"); both point to the sitemap version.
    const canonicalPath = `/wholesale-medicines/pharmaceutical-brands/${(slug || '').replace(/-*price-list$/, '').replace(/^-+|-+$/g, '')}-price-list`;

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <SEOHead
                title={`Wholesale ${brandName} Price List Rajasthan - Balaji Pharma`}
                description={seoDescription || `Get the latest ${brandName} medicine price list for retailers in Rajasthan. Bulk discounts on all ${brandName} products.`}
                keywords={seoKeywords}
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
                        "image": brandLogoUrl ? absoluteUrl(brandLogoUrl) : undefined,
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
                    ...products.slice(0, 10).map(product => ({
                        "@context": "https://schema.org",
                        "@type": "Product",
                        "name": product.productName,
                        "brand": {
                            "@type": "Brand",
                            "name": brandName
                        },
                        // Public MRP only: the trade rate and stock are private (never in schema or HTML).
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
                        {brandLogoUrl && (
                            <div className="bg-white p-3 rounded-xl shadow-lg w-24 h-24 flex items-center justify-center shrink-0">
                                <img
                                    src={brandLogoUrl}
                                    alt={`${brandName} logo`}
                                    className="max-w-full max-h-full object-contain"
                                />
                            </div>
                        )}
                        <h1 className="text-4xl md:text-5xl font-bold">{brandName} Wholesale Distributor Rajasthan</h1>
                    </div>


                    {/* Rich Content for SEO */}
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
                    {lastUpdated && (
                        <p className="mt-4 text-sm text-slate-400">Last updated: {formatDateTimeIST(lastUpdated)}</p>
                    )}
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
                                placeholder={`Search ${brandName} products...`}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brandBlue/50 transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-full">
                            <CheckCircle2 size={16} /> Live Stock Status
                        </div>
                    </div>

                    {legacy && (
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
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider w-[10%]">Stock</th>
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider text-right w-[15%]">MRP</th>
                                    <th className="p-3 md:p-5 font-semibold text-brandBlue uppercase text-[10px] md:text-xs tracking-wider text-right w-[15%]">Net Rate</th>
                                    <th className="p-3 md:p-5 font-semibold text-slate-500 uppercase text-[10px] md:text-xs tracking-wider text-center w-[20%]">Order</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-500">
                                            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-brandBlue" />
                                            Fetching latest {brandName} rates...
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-red-500 font-medium">
                                            {error}
                                        </td>
                                    </tr>
                                ) : filteredProducts.length > 0 ? (
                                    filteredProducts.map((product, idx) => (
                                        <tr key={idx} className="hover:bg-blue-50/50 transition-colors group">
                                            <td className="p-2 md:p-5 align-top">
                                                <div className="font-bold text-slate-800 text-xs md:text-base group-hover:text-brandBlue transition-colors whitespace-normal break-words">{product.productName}</div>
                                                <div className="text-[10px] md:text-xs text-slate-500 mt-0.5 md:mt-1">{product.composition}</div>
                                            </td>
                                            <td className="p-2 md:p-5 align-top">
                                                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border border-slate-200 whitespace-nowrap">
                                                    {product.packing}
                                                </span>
                                            </td>
                                            <td className="p-2 md:p-5 align-top">
                                                {!stockLoaded ? (
                                                    <span className="inline-block text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border whitespace-nowrap font-medium bg-slate-50 text-slate-400 border-slate-200">—</span>
                                                ) : (
                                                <span className={`inline-block text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border whitespace-nowrap font-medium ${!product.stock || product.stock === '0'
                                                    ? 'bg-red-50 text-red-600 border-red-100'
                                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                    }`}>
                                                    {!product.stock || product.stock === '0' ? 'Out of Stock' : `${product.stock} Qty`}
                                                </span>
                                                )}
                                            </td>
                                            <td className="p-2 md:p-5 text-right text-slate-600 font-bold text-xs md:text-sm align-top">{formatPrice(product.mrp)}</td>
                                            <td className="p-2 md:p-5 text-right font-bold text-emerald-600 text-sm md:text-lg align-top">{formatPrice(product.saleRate)}</td>
                                            <td className="p-2 md:p-5 align-top text-center">
                                                {(() => {
                                                    const cartItem = items.find(i => i.productName === product.productName);
                                                    return cartItem ? (
                                                        <div className="flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 rounded-lg p-1 min-w-[100px] mx-auto">
                                                            <button
                                                                onClick={() => updateQuantity(product.productName, -1)}
                                                                className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                            >
                                                                -
                                                            </button>
                                                            <QuantityInput productName={product.productName} quantity={cartItem.quantity} />
                                                            <button
                                                                onClick={() => updateQuantity(product.productName, 1)}
                                                                className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-slate-700 hover:text-brandBlue font-bold"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => addItem({
                                                                ...product,
                                                                brandName: product.division || brandName,
                                                                brandSlug: slug || ''
                                                            })}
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
                                        <td colSpan={6} className="p-12 text-center text-slate-400">
                                            No products found matching "{searchTerm}"
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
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
