import React, { useEffect } from 'react';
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col pb-16 md:pb-0">
      <Analytics />
      <SchemaMarkup schema={orgSchema} />
      <ScrollToTop />
      {/* Navbar now handles navigation via Links */}
      <Navbar />

      <main className="flex-grow">
        {/* AppRoutes handles the routing for /, /about, etc. using the new pages */}
        <AppRoutes />
      </main>

      <CartDrawer />
      <Footer />
      <MobileActionBar />
    </div>
  );
}

export default App;
