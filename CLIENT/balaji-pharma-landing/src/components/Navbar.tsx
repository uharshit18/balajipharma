import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_ITEMS, LOGO_URL } from '../constants';
import { Button } from './UI/Button';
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
  const WHITE_BG_PAGES = ['/contact', '/compliance', '/terms-of-service', '/privacy-policy', '/returns-policy', '/login', '/register', '/account', '/admin/retailers'];
  const isWhiteBgPage = WHITE_BG_PAGES.includes(currentPath);

  // Force scrolled appearance if it's a white page, OR if actually scrolled, OR if menu is open
  const showWhiteNavbar = isWhiteBgPage || scrolled || isOpen;

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${showWhiteNavbar ? 'bg-white shadow-sm py-2' : 'bg-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2 cursor-pointer group min-w-0 flex-1 mr-2" onClick={() => setIsOpen(false)}>
            <img
              src={LOGO_URL}
              alt="Balaji Pharma"
              width="97"
              height="126"
              className={`transition-all duration-300 object-contain drop-shadow-sm group-hover:scale-105 flex-shrink-0 w-auto ${showWhiteNavbar ? 'h-10 md:h-12' : 'h-12 md:h-16'}`}
            />
            <div className={`flex flex-col justify-center transition-opacity duration-300 min-w-0 ${showWhiteNavbar ? 'opacity-100' : 'opacity-90'}`}>
              <span className={`font-extrabold leading-none tracking-tight font-sans drop-shadow-sm transition-colors duration-300 truncate ${showWhiteNavbar ? 'text-lg md:text-xl text-blue-950' : 'text-xl md:text-3xl text-white'}`}>
                Balaji Pharma
              </span>
              <span className={`text-[10px] md:text-xs font-bold uppercase tracking-wider md:tracking-widest mt-0.5 md:mt-1 transition-colors duration-300 truncate ${showWhiteNavbar ? 'text-blue-600' : 'text-blue-200'}`}>
                Wholesalers & Distributors
              </span>
            </div>
          </Link>

          {/* Desktop Menu - Creada Style */}
          <div className="hidden xl:flex items-center space-x-8">
            <div className={`flex items-center space-x-1 p-1 rounded-full backdrop-blur-sm border transition-all duration-300 ${showWhiteNavbar ? 'bg-slate-100/50 border-white/20' : 'bg-white/10 border-white/10'}`}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.href === currentPath || (item.href === '/' && currentPath === '/');
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={`relative px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${isActive
                      ? 'text-brandBlue bg-white shadow-sm'
                      : showWhiteNavbar
                        ? 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-4 pl-4">
              <button
                type="button"
                onClick={toggleCart}
                className={`relative w-12 h-12 flex items-center justify-center rounded-full transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue hover:bg-blue-50' : 'text-white/90 hover:text-white hover:bg-white/10'}`}
              >
                <span className="sr-only">{cartTotal ? 'Order list, items:' : 'Order list'}</span>
                <ShoppingBag size={20} aria-hidden="true" />
                {cartTotal > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                    {cartTotal}
                  </span>
                )}
              </button>

              <a
                href={telHref(LANDLINE)}
                className={`hidden xl:flex items-center gap-2 font-medium text-sm transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue' : 'text-white/90 hover:text-white'}`}
              >
                <Phone size={16} />
                <span><Fact value={displayPhone(LANDLINE)} label="landline" /></span>
              </a>
              <Link
                to={account.user ? '/account' : '/login'}
                className={`font-medium text-sm transition-colors ${showWhiteNavbar ? 'text-slate-600 hover:text-brandBlue' : 'text-white/90 hover:text-white'}`}
              >
                {account.user ? 'My account' : 'Retailer login'}
              </Link>
              <Link to="/contact">
                <Button variant="primary" size="md" className="shadow-lg shadow-blue-500/20">
                  Enquire Now
                </Button>
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="xl:hidden flex-shrink-0 flex items-center gap-3">
            <a href={telHref(LANDLINE)} aria-label="Call Balaji Pharma" className={`flex items-center justify-center w-10 h-10 rounded-full shadow-sm transition-colors ${showWhiteNavbar ? 'bg-blue-50 text-brandBlue' : 'bg-white/20 text-white backdrop-blur-sm'}`}>
              <Phone size={20} fill="currentColor" />
            </a>
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close Menu" : "Open Menu"}
              className={`focus:outline-none p-2 rounded-lg backdrop-blur-sm transition-colors ${showWhiteNavbar ? 'text-slate-700 hover:text-brandBlue bg-white/50' : 'text-white hover:bg-white/20'}`}
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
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
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white xl:hidden flex flex-col p-6"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <img src={LOGO_URL} alt="Balaji Pharma" className="h-10 object-contain" />
                <span className="font-extrabold text-lg text-blue-950">Balaji Pharma</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex flex-col space-y-6">
              {NAV_ITEMS.map((item, idx) => (
                <motion.div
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
                </motion.div>
              ))}
            </div>

            <motion.div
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
              <Link to={account.user ? '/account' : '/login'} onClick={() => setIsOpen(false)} className="flex items-center h-12 text-lg font-semibold text-brandBlue">
                {account.user ? 'My account' : 'Retailer login (trade rates)'}
              </Link>
              <Link to="/contact" onClick={() => setIsOpen(false)}>
                <Button fullWidth size="lg" className="mt-4">
                  Start Enquiry
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

