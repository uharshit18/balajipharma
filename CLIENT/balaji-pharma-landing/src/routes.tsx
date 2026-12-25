import React, { Suspense, useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/PageTransition';
import LoadingSpinner from './components/UI/LoadingSpinner';
import { LoadErrorBoundary } from './components/LoadErrorBoundary';
import { usePageData } from './context/PageData';
import { lazyPage } from './utils/load';

// Lazy Load Pages to reduce initial bundle size
const Home = lazyPage(() => import('./pages/Home'));
const loadBrandIndex = () => import('./pages/WholesaleRajasthan');
const WholesaleRajasthan = lazyPage(loadBrandIndex);
const loadBrandPage = () => import('./pages/BrandPriceList');
const BrandPriceList = lazyPage(loadBrandPage);
const About = lazyPage(() => import('./pages/About'));
const Contact = lazyPage(() => import('./pages/Contact'));
const CityPage = lazyPage(() => import('./pages/CityPage'));

// Lazy Load City & Segment Pages
const BhilwaraCity = lazyPage(() => import('./pages/BhilwaraCity').then(module => ({ default: module.BhilwaraCity })));
const JaipurCity = lazyPage(() => import('./pages/JaipurCity').then(module => ({ default: module.JaipurCity })));
const ChittorgarhCity = lazyPage(() => import('./pages/ChittorgarhCity').then(module => ({ default: module.ChittorgarhCity })));
const AjmerCity = lazyPage(() => import('./pages/AjmerCity').then(module => ({ default: module.AjmerCity })));
const UdaipurCity = lazyPage(() => import('./pages/UdaipurCity').then(module => ({ default: module.UdaipurCity })));
const JodhpurCity = lazyPage(() => import('./pages/JodhpurCity').then(module => ({ default: module.JodhpurCity })));
const KotaCity = lazyPage(() => import('./pages/KotaCity').then(module => ({ default: module.KotaCity })));
const KishangarhCity = lazyPage(() => import('./pages/KishangarhCity').then(module => ({ default: module.KishangarhCity })));
const BeawarCity = lazyPage(() => import('./pages/BeawarCity').then(module => ({ default: module.BeawarCity })));
const BundiCity = lazyPage(() => import('./pages/BundiCity').then(module => ({ default: module.BundiCity })));

const CustomerSegmentPage = lazyPage(() => import('./pages/CustomerSegmentPage'));
const PrivacyPolicy = lazyPage(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazyPage(() => import('./pages/TermsOfService'));
const Compliance = lazyPage(() => import('./pages/Compliance'));
const ReturnsPolicy = lazyPage(() => import('./pages/ReturnsPolicy'));
const NotFound = lazyPage(() => import('./pages/NotFound'));
const Login = lazyPage(() => import('./pages/account/Login'));
const ForgotPassword = lazyPage(() => import('./pages/account/ForgotPassword'));
const ResetPassword = lazyPage(() => import('./pages/account/ResetPassword'));
const Welcome = lazyPage(() => import('./pages/account/Welcome'));
const Register = lazyPage(() => import('./pages/account/Register'));
const Account = lazyPage(() => import('./pages/account/Account'));
const AdminRetailers = lazyPage(() => import('./pages/account/AdminRetailers'));
const AdminSeo = lazyPage(() => import('./pages/account/AdminSeo'));

const AppRoutes: React.FC = () => {
    const location = useLocation();
    // Fetch the two most opened pages' scripts (about 10 KB) once this page has settled, so a tap opens them at once.
    useEffect(() => {
        const timer = setTimeout(() => [loadBrandPage, loadBrandIndex].forEach((load) => load().catch(() => {})), 2500);
        return () => clearTimeout(timer);
    }, []);
    // The pre-rendered 404 page is served for every unknown URL, including mistyped brand URLs that match a
    // route pattern. Keep showing the 404 page for that first URL instead of the brand template.
    const { notFound } = usePageData();
    const firstPath = useRef(location.pathname);
    if (notFound && location.pathname === firstPath.current) {
        return (
            <Suspense fallback={<LoadingSpinner />}>
                <NotFound />
            </Suspense>
        );
    }
    return (
        <LoadErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<LoadingSpinner />}>
            {/* initial={false}: the first page shows straight from the pre-rendered HTML (no fade-in from invisible);
                page transitions still animate when navigating inside the site. */}
            <AnimatePresence mode="wait" initial={false}>
                <Routes location={location} key={location.pathname}>
                    <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                    <Route path="/wholesale-medicines-rajasthan" element={<PageTransition><WholesaleRajasthan /></PageTransition>} />

                    {/* Brand Pages */}
                    <Route path="/wholesale-medicines/pharmaceutical-brands/:slug" element={<PageTransition><BrandPriceList /></PageTransition>} />

                    {/* City Pages */}
                    <Route path="/pharma-distributor-bhilwara" element={<PageTransition><BhilwaraCity /></PageTransition>} />
                    <Route path="/pharma-distributor-jaipur" element={<PageTransition><JaipurCity /></PageTransition>} />
                    <Route path="/pharma-distributor-chittorgarh" element={<PageTransition><ChittorgarhCity /></PageTransition>} />
                    <Route path="/pharma-distributor-ajmer" element={<PageTransition><AjmerCity /></PageTransition>} />
                    <Route path="/pharma-distributor-udaipur" element={<PageTransition><UdaipurCity /></PageTransition>} />
                    <Route path="/pharma-distributor-jodhpur" element={<PageTransition><JodhpurCity /></PageTransition>} />
                    <Route path="/pharma-distributor-kota" element={<PageTransition><KotaCity /></PageTransition>} />
                    <Route path="/pharma-distributor-kishangarh" element={<PageTransition><KishangarhCity /></PageTransition>} />
                    <Route path="/pharma-distributor-beawar" element={<PageTransition><BeawarCity /></PageTransition>} />
                    <Route path="/pharma-distributor-bundi" element={<PageTransition><BundiCity /></PageTransition>} />
                    <Route path="/pharma-wholesaler-:city" element={<PageTransition><CityPage /></PageTransition>} />

                    {/* Customer Segment Pages */}
                    <Route path="/medical-distributor/:segment" element={<PageTransition><CustomerSegmentPage /></PageTransition>} />

                    {/* Info Pages */}
                    <Route path="/about" element={<PageTransition><About /></PageTransition>} />
                    <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
                    <Route path="/compliance" element={<PageTransition><Compliance /></PageTransition>} />
                    <Route path="/privacy-policy" element={<PageTransition><PrivacyPolicy /></PageTransition>} />
                    <Route path="/terms-of-service" element={<PageTransition><TermsOfService /></PageTransition>} />
                    <Route path="/returns-policy" element={<PageTransition><ReturnsPolicy /></PageTransition>} />

                    {/* Retailer accounts (noindex) */}
                    <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                    <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
                    <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
                    <Route path="/welcome" element={<PageTransition><Welcome /></PageTransition>} />
                    <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
                    <Route path="/account" element={<PageTransition><Account /></PageTransition>} />
                    <Route path="/admin/retailers" element={<PageTransition><AdminRetailers /></PageTransition>} />
                    <Route path="/admin/seo" element={<PageTransition><AdminSeo /></PageTransition>} />

                    {/* Unknown URLs: real 404 page (Vercel serves dist/404.html with status 404) */}
                    <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
                </Routes>
            </AnimatePresence>
        </Suspense>
        </LoadErrorBoundary>
    );
};

export default AppRoutes;
