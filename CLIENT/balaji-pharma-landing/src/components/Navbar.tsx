import React, { useState, useEffect } from 'react';
import { X, Phone, ClipboardList, Search, LogIn, User } from 'lucide-react';
import { openSearch } from './Search/searchEvents';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { NAV_ITEMS, LOGO_URL } from '../constants';
import { useCart } from '../context/CartContext';
import { Fact, LANDLINE, MOBILE, MOBILE_ALT, telHref, displayPhone } from '../config/site';
import { useAccount } from '../context/AccountContext';

interface NavbarProps {
  onNavigate?: (view: 'home' | 'about' | 'brands', hash?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { toggleCart, cartTotal } = useCart();
  const account = useAccount();
  const location = useLocation();
  const currentPath = location.pathname;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pages where the navbar should always look "scrolled" (white bg, dark text)
  // because they don't have a dark hero section.
  const WHITE_BG_PAGES = ['/contact', '/compliance', '/terms-of-service', '/privacy-policy', '/returns-policy', '/login', '/register', '/welcome', '/forgot-password', '/reset-password', '/account', '/admin/retailers', '/admin/seo'];
  const isWhiteBgPage = WHITE_BG_PAGES.includes(currentPath);

  // Force scrolled appearance if it's a white page, OR if actually scrolled, OR if menu is open
  const showWhiteNavbar = isWhiteBgPage || scrolled || isOpen;
  // Pages whose header is plain navy (no photo): a solid navy bar at the top looks the same and keeps the
  // white logo text on a dark background. The homepage keeps a transparent bar over its hero photo.
  const navyHero = currentPath === '/wholesale-medicines-rajasthan' || currentPath.startsWith('/wholesale-medicines/');

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${showWhiteNavbar ? 'bg-white shadow-sm py-2' : navyHero ? 'bg-surface-dark py-4' : 'bg-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center gap-4">
          {/* Logo Section */}
          <Link to="/" aria-label="Balaji Pharma home" className="flex items-center gap-2 cursor-pointer group min-w-0 xl:shrink-0 rounded-control" onClick={() => setIsOpen(false)}>
            <img
              src={LOGO_URL}
              alt="Balaji Pharma"
              width="97"
              height="126"
              className={`transition-all duration-300 object-contain drop-shadow-sm group-hover:scale-105 flex-shrink-0 w-auto ${showWhiteNavbar ? 'h-10 md:h-12' : 'h-10 min-[400px]:h-12 md:h-16'}`}
            />
            <div className={`flex flex-col justify-center transition-opacity duration-300 min-w-0 ${showWhiteNavbar ? 'opacity-100' : 'opacity-90'}`}>
              <span className={`font-extrabold leading-none tracking-tight font-sans drop-shadow-sm transition-colors duration-300 whitespace-nowrap ${showWhiteNavbar ? 'text-lg md:text-xl text-blue-950' : 'text-lg min-[400px]:text-xl md:text-2xl text-white'}`}>
                Balaji Pharma
              </span>
              <span className={`max-[399px]:hidden text-xs font-bold uppercase tracking-wide mt-0.5 md:mt-1 transition-colors duration-300 whitespace-nowrap ${showWhiteNavbar ? 'text-blue-700' : 'text-blue-200'}`}>
                Wholesalers & Distributors
              </span>
            </div>
          </Link>

          {/* Desktop menu (from 1280 px). Nothing in it may wrap or shrink: tests/ui/layout.spec.ts checks every
              width from 1280 to 2560 px that no two items overlap and no label breaks onto a second line. */}
          <div className="hidden xl:flex items-center gap-4 2xl:gap-6 shrink-0 whitespace-nowrap">
            <div className={`flex items-center gap-1 p-1 rounded-full backdrop-blur-sm border transition-all duration-300 ${showWhiteNavbar ? 'bg-slate-100/50 border-slate-200' : 'bg-white/10 border-white/10'}`}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.href === currentPath;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex items-center h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${isActive
                      ? 'text-brandBlue bg-white shadow-sm'
                      : showWhiteNavbar
                        ? 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openSearch}
                className={`flex items-center gap-2 h-11 pl-3 pr-3 2xl:pr-2 rounded-full border text-sm whitespace-nowrap transition-colors ${showWhiteNavbar ? 'border-slate-200 text-slate-600 hover:border-brandBlue hover:text-brandBlue' : 'border-white/20 text-white/90 hover:bg-white/10'}`}
              >
                <Search size={18} aria-hidden="true" />
                <span>Search</span>
                <kbd className={`hidden 2xl:inline text-xs font-sans px-1.5 py-0.5 rounded ${showWhiteNavbar ? 'bg-slate-100 text-slate-600' : 'bg-white/10 text-white/80'}`}>Ctrl K</kbd>
              </button>
              <button
                type="button"
                onClick={toggleCart}
                className={`relative w-11 h-11 flex items-center justify-center rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue hover:bg-blue-50' : 'text-white/90 hover:text-white hover:bg-white/10'}`}
              >
                <span className="sr-only">{cartTotal ? 'Order list, items:' : 'Order list'}</span>
                <ClipboardList size={20} aria-hidden="true" />
                {cartTotal > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-red-600 text-white text-xs font-bold flex items-center justify-center rounded-full border border-white tabular-nums">
                    {cartTotal}
                  </span>
                )}
              </button>
              {/* Phone as an icon button: the number is in its label and tooltip (and in the footer and contact band) */}
              <a
                href={telHref(LANDLINE)}
                aria-label={`Call ${displayPhone(LANDLINE)}`}
                title={`Call ${displayPhone(LANDLINE)}`}
                className={`flex items-center justify-center w-11 h-11 rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue hover:bg-blue-50' : 'text-white/90 hover:text-white hover:bg-white/10'}`}
              >
                <Phone size={18} aria-hidden="true" />
              </a>
              <Link
                to={account.user ? '/account' : '/login'}
                className={`inline-flex items-center h-11 px-2 font-medium text-sm whitespace-nowrap transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue' : 'text-white/90 hover:text-white'}`}
              >
                {account.user ? 'My account' : 'Retailer login'}
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center h-11 px-5 rounded-control bg-brandBlue hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap shadow-lg shadow-blue-500/20 transition-colors"
              >
                Enquire Now
              </Link>
            </div>
          </div>

          {/* Compact header (below 1280 px): search, order list (tablets; phones use the bottom bar), call, menu */}
          <div className="xl:hidden flex-shrink-0 flex items-center gap-1">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search medicines and brands"
              className={`flex items-center justify-center w-11 h-11 rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
            >
              <Search size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleCart}
              className={`relative hidden md:flex items-center justify-center w-11 h-11 rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
            >
              <span className="sr-only">{cartTotal ? 'Order list, items:' : 'Order list'}</span>
              <ClipboardList size={22} aria-hidden="true" />
              {cartTotal > 0 && (
                <span className="absolute top-0 right-0 min-w-5 h-5 px-1 bg-red-600 text-white text-xs font-bold flex items-center justify-center rounded-full border border-white tabular-nums">
                  {cartTotal}
                </span>
              )}
            </button>
            <a href={telHref(LANDLINE)} aria-label="Call Balaji Pharma" className={`hidden md:flex items-center justify-center w-11 h-11 rounded-full transition-colors ${showWhiteNavbar ? 'bg-blue-50 text-brandBlue' : 'bg-white/20 text-white backdrop-blur-sm'}`}>
              <Phone size={20} fill="currentColor" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className={`flex items-center justify-center w-11 h-11 rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-700 hover:text-brandBlue hover:bg-slate-100' : 'text-white hover:bg-white/20'}`}
            >
              {isOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                  <line x1="4" x2="20" y1="12" y2="12" />
                  <line x1="4" x2="20" y1="6" y2="6" />
                  <line x1="4" x2="20" y1="18" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu - Full Screen Slide In */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white xl:hidden flex flex-col p-6 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <img src={LOGO_URL} alt="Balaji Pharma" className="h-10 object-contain" />
                <span className="font-extrabold text-lg text-blue-950">Balaji Pharma</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                className="w-11 h-11 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col space-y-6">
              {NAV_ITEMS.map((item, idx) => (
                <m.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link
                    to={item.href}
                    className={`text-3xl font-bold tracking-tight ${item.href === currentPath ? 'text-brandBlue' : 'text-slate-800'}`}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.label}
                  </Link>
                </m.div>
              ))}
            </div>

            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-auto mb-10 space-y-4"
            >
              <div className="h-px bg-slate-100 w-full mb-6"></div>
              <p className="text-slate-500 text-sm uppercase tracking-wider font-semibold">Get in Touch</p>
              <a href={telHref(LANDLINE)} className="flex items-center gap-3 text-xl font-bold text-slate-900">
                <Phone className="text-brandBlue" /> <Fact value={displayPhone(LANDLINE)} label="landline" />
              </a>
              {[MOBILE, MOBILE_ALT].filter(Boolean).map((num) => (
                <a key={num} href={telHref(num)} className="flex items-center gap-3 text-lg font-semibold text-slate-700">
                  <Phone className="text-brandBlue" size={20} /> {displayPhone(num)}
                </a>
              ))}
              <Link
                to={account.user ? '/account' : '/login'}
                onClick={() => setIsOpen(false)}
                className="mt-4 flex items-center justify-center gap-2 w-full min-h-14 px-8 rounded-control border-2 border-brandBlue bg-white hover:bg-blue-50 text-brandBlue text-lg font-semibold transition-colors"
              >
                {account.user ? <User size={20} aria-hidden="true" /> : <LogIn size={20} aria-hidden="true" />}
                {account.user ? 'My account' : <span>Retailer login <span className="font-medium text-base text-slate-600">· trade rates</span></span>}
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center w-full min-h-14 px-8 rounded-control bg-brandBlue hover:bg-blue-700 text-white text-lg font-semibold"
              >
                Start Enquiry
              </Link>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

