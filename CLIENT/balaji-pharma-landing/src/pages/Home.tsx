import React, { useEffect, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../components/Hero';
import { GoogleReviewsBar } from '../components/GoogleReviewsBar';
import { StartOrder } from '../components/StartOrder';
import { BrandShowcase } from '../components/BrandShowcase';
import { HowItWorks } from '../components/HowItWorks';
import SEOHead from '../components/SEOHead';
import { SITE, absoluteUrl } from '../config/site';
import { LoadErrorBoundary } from '../components/LoadErrorBoundary';
import { lazyPage } from '../utils/load';
import { WAREHOUSE_PHOTO } from '../utils/heroPhoto';

// Lazy Load Below-the-Fold Components
const Features = lazyPage(() => import('../components/Features').then(module => ({ default: module.Features })));
const Testimonials = lazyPage(() => import('../components/Testimonials').then(module => ({ default: module.Testimonials })));
const CoverageArea = lazyPage(() => import('../components/CoverageArea').then(module => ({ default: module.CoverageArea })));

const SuspenseFallback = () => <div className="h-40 w-full bg-surface-alt"></div>;

const Home: React.FC = () => {
    const location = useLocation();

    // Handle hash navigation (e.g., #contact)
    useEffect(() => {
        if (location.hash) {
            const element = document.getElementById(location.hash.substring(1));
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, [location]);

    const handleNavigation = (view: 'home' | 'about' | 'brands', hash?: string) => {
        // Legacy handler, mostly for the Hero button if it still uses it.
        // In the new Hero, we use Links, but we keep this for type compatibility if needed.
        if (hash) {
            const element = document.getElementById(hash.substring(1));
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    // WebSite Schema for "Site Name"
    const websiteSchema = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": SITE.name,
        "alternateName": SITE.name,
        "url": absoluteUrl('/'),
        "potentialAction": {
            "@type": "SearchAction",
            "target": absoluteUrl('/wholesale-medicines-rajasthan?q={search_term_string}'),
            "query-input": "required name=search_term_string"
        }
    });

    return (
        <div className="min-h-screen bg-white">
            {/* Hero background photo: preloaded on the homepage only (same sizes as Hero.tsx) */}
            <Helmet>
                <link
                    rel="preload"
                    as="image"
                    href={WAREHOUSE_PHOTO.src}
                    {...{ imagesrcset: WAREHOUSE_PHOTO.srcSet, imagesizes: WAREHOUSE_PHOTO.sizes, fetchpriority: 'high' }}
                />
            </Helmet>
            <SEOHead
                title="Balaji Pharma | Wholesale Medicines & Stockist in Rajasthan"
                description={`Balaji Pharma is a wholesale medicine supplier in Bhilwara, Rajasthan. Authorized distributor for Cipla, Sun Pharma${SITE.counts.brands ? ` and ${SITE.counts.brands} brands` : ' and other top brands'}. Bulk delivery to Jaipur, Udaipur and Bhilwara.`}
                keywords="wholesale pharmaceuticals rajasthan, medicine distributor bhilwara, bulk medicine supplier jaipur, pharma stockist rajasthan, Balaji Pharma"
                schema={websiteSchema}
            />

            {/* Seven sections: hero with search, browse by type + latest price lists, brands, how ordering works, why us, coverage, contact.
                The corporate profile and licence cards live on /about and /compliance. */}
            <Hero />
            <GoogleReviewsBar />
            <StartOrder />
            <BrandShowcase />
            <HowItWorks />

            <div id="network">
                <LoadErrorBoundary fallback={null}>
                    <Suspense fallback={<SuspenseFallback />}>
                        <Features />
                    </Suspense>
                </LoadErrorBoundary>
            </div>

            <LoadErrorBoundary fallback={null}>
                <Suspense fallback={<SuspenseFallback />}>
                    <CoverageArea />
                </Suspense>
            </LoadErrorBoundary>

            <LoadErrorBoundary fallback={null}>
                <Suspense fallback={<SuspenseFallback />}>
                    <Testimonials />
                </Suspense>
            </LoadErrorBoundary>
        </div>
    );
};

export default Home;
