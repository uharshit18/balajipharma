import React, { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { SearchProduct } from '../../types';

// "Add" until the product is in the order list, then a − qty + stepper (− at 1 removes it).
export const QtyStepper: React.FC<{ product: SearchProduct; className?: string }> = ({ product, className = '' }) => {
    const { items, addItem, updateQuantity, setQuantity, removeItem } = useCart();
    const inList = items.find((i) => i.productName === product.productName);
    const [draft, setDraft] = useState(String(inList?.quantity ?? 1));
    useEffect(() => setDraft(String(inList?.quantity ?? 1)), [inList?.quantity]);

    if (!inList) {
        return (
            <button
                type="button"
                onClick={() => addItem(product)}
                aria-label={`Add ${product.productName} to order list`}
                className={`inline-flex items-center justify-center gap-1 h-11 min-w-[4.5rem] px-3 sm:min-w-[5.5rem] sm:px-4 rounded-control border border-brandBlue text-brandBlue text-sm font-semibold hover:bg-brandBlue hover:text-white transition-colors ${className}`}
            >
                <Plus size={16} aria-hidden="true" /> Add
            </button>
        );
    }

    const commit = () => {
        const n = parseInt(draft, 10);
        if (n > 0) setQuantity(product.productName, n);
        else setDraft(String(inList.quantity));
    };
    const btn = 'w-11 h-11 flex items-center justify-center text-slate-700 hover:text-brandBlue hover:bg-white rounded-control';
    return (
        <div className={`inline-flex items-center rounded-control bg-brandLight border border-blue-200 ${className}`}>
            <button
                type="button"
                onClick={() => (inList.quantity <= 1 ? removeItem(product.productName) : updateQuantity(product.productName, -1))}
                aria-label={inList.quantity <= 1 ? `Remove ${product.productName}` : `One less ${product.productName}`}
                className={btn}
            >
                <Minus size={16} aria-hidden="true" />
            </button>
            <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={draft}
                onChange={(e) => /^\d*$/.test(e.target.value) && setDraft(e.target.value)}
                onBlur={commit}
                onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                onFocus={(e) => e.target.select()}
                aria-label={`Quantity of ${product.productName}`}
                className="w-8 sm:w-10 h-11 bg-transparent text-center text-sm font-bold text-ink tabular-nums outline-none"
            />
            <button type="button" onClick={() => updateQuantity(product.productName, 1)} aria-label={`One more ${product.productName}`} className={btn}>
                <Plus size={16} aria-hidden="true" />
            </button>
        </div>
    );
};
