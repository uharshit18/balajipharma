import React from 'react';
import { ClipboardList, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

// Tablets and desktops: a summary pill while browsing ("5 items · Review and send"). Phones use the bottom bar.
export const OrderListBar: React.FC = () => {
    const { items, cartTotal, isCartOpen, openCart } = useCart();
    if (!items.length || isCartOpen) return null;
    return (
        <button
            type="button"
            onClick={openCart}
            data-print="hide"
            className="hidden md:inline-flex fixed z-40 bottom-6 right-6 items-center gap-3 min-h-12 pl-4 pr-5 rounded-full bg-ink text-white shadow-overlay hover:bg-slate-800 transition-colors duration-fast"
        >
            <ClipboardList size={18} aria-hidden="true" />
            <span className="text-sm font-semibold">
                {items.length} {items.length === 1 ? 'product' : 'products'} · {cartTotal} units
            </span>
            <span className="text-sm text-blue-300 font-semibold inline-flex items-center gap-1">
                Review and send <ArrowRight size={16} aria-hidden="true" />
            </span>
        </button>
    );
};
