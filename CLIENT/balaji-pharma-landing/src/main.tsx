import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { CartProvider } from './context/CartContext';
import { AccountProvider } from './context/AccountContext';
import { PageDataProvider, PageData } from './context/PageData';
import '@fontsource-variable/inter/wght.css';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Data the pre-renderer embedded for this page (empty for the plain app shell).
const pageData: PageData = (window as unknown as { __PAGE_DATA__?: PageData }).__PAGE_DATA__ ?? {};

const app = (
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <PageDataProvider value={pageData}>
          <AccountProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </AccountProvider>
        </PageDataProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);

// Pre-rendered pages already contain the HTML: attach to it instead of re-drawing.
if (rootElement.firstElementChild) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  ReactDOM.createRoot(rootElement).render(app);
}
