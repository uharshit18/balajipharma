import React from 'react';
import { Phone, MessageCircle, ClipboardList } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { telHref, waLink, MOBILE, LANDLINE } from '../config/site';

// Sticky bar on phones: Call, WhatsApp, Order list. Hidden from md up (the navbar has these there).
// Call/WhatsApp clicks are tracked by the site-wide link listener in utils/analytics.ts.
export const MobileActionBar: React.FC = () => {
    const { toggleCart, cartTotal } = useCart();
    const item = 'flex-1 flex flex-col items-center justify-center gap-0.5 min-h-14 text-xs font-semibold';
    return (
        <nav aria-label="Quick actions" className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-2px_8px_rgba(0,0,0,0.06)] flex pb-[env(safe-area-inset-bottom)]">
            <a href={telHref(MOBILE || LANDLINE)} className={`${item} text-slate-800`}>
                <Phone size={20} aria-hidden="true" /> Call
            </a>
            <a href={waLink()} target="_blank" rel="noreferrer" className={`${item} text-green-800`}>
                <MessageCircle size={20} aria-hidden="true" /> WhatsApp
            </a>
            <button type="button" onClick={toggleCart} className={`${item} text-brandBlue relative`}>
                <ClipboardList size={20} aria-hidden="true" />
                Order list
                {cartTotal > 0 && (
                    <span className="absolute top-1 right-[calc(50%-1.5rem)] min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-[11px] leading-5 text-center">
                        {cartTotal}
                    </span>
                )}
            </button>
        </nav>
    );
};
