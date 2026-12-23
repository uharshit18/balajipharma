import React, { useEffect } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { Toaster } from './components/UI/Toaster';
import { OrderListBar } from './components/Cart/OrderListBar';
import { SearchLauncher } from './components/Search/SearchLauncher';
import { startAnalytics } from './utils/analytics';
import { Analytics } from "@vercel/analytics/react";
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/Cart/CartDrawer';
import { MobileActionBar } from './components/MobileActionBar';
import AppRoutes from './routes';
import ScrollToTop from './components/ScrollToTop';

import SchemaMarkup from './components/SEO/SchemaMarkup';
import { organisationSchema } from './config/site';

function App() {
  // Built from site.config.json; facts that are blank are left out of the schema.
  const orgSchema = organisationSchema();
  useEffect(() => startAnalytics(), []);

  return (
    // LazyMotion loads only the animation features the site uses; reducedMotion="user" turns movement off
    // for visitors whose phone or computer asks for reduced motion.
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col pb-16 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-3 focus:rounded-control focus:bg-white focus:text-ink focus:shadow-overlay font-semibold">
        Skip to main content
      </a>
      {/* The reset page's address holds a one-time token: it is never sent to analytics. */}
      <Analytics beforeSend={(event) => (event.url.includes('/reset-password') ? null : event)} />
      <SchemaMarkup schema={orgSchema} />
      <ScrollToTop />
      {/* Navbar now handles navigation via Links */}
      <Navbar />

      <main id="main" tabIndex={-1} className="flex-grow outline-none">
        {/* AppRoutes handles the routing for /, /about, etc. using the new pages */}
        <AppRoutes />
      </main>

      <CartDrawer />
      <Footer />
      <MobileActionBar />
      <OrderListBar />
      <Toaster />
      <SearchLauncher />
    </div>
    </MotionConfig>
    </LazyMotion>
  );
}

export default App;
