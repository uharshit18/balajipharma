import React, { createContext, useContext, useState, useEffect, startTransition } from 'react';
import type { SearchProduct } from '../types';
import { toast } from '../components/UI/Toaster';
import { track } from '../utils/analytics';

export interface CartItem extends SearchProduct {
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    partyName: string;
    isCartOpen: boolean;
    setPartyName: (name: string) => void;
    addItem: (product: SearchProduct) => void;
    removeItem: (productName: string) => void;
    updateQuantity: (productName: string, delta: number) => void;
    setQuantity: (productName: string, qty: number) => void;
    clearCart: () => void;
    toggleCart: () => void;
    openCart: () => void;
    /** Replace the list with these items (Repeat last order) */
    replaceItems: (items: CartItem[]) => void;
    cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Start empty so the pre-rendered HTML and the first browser render match;
    // the saved cart is restored right after the page loads.
    const [items, setItems] = useState<CartItem[]>([]);
    const [partyName, setPartyName] = useState('');
    const [restored, setRestored] = useState(false);

    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        // A transition lets React finish attaching to the pre-rendered HTML before this update,
        // instead of discarding that HTML and redrawing (React error #421).
        startTransition(() => {
            try {
                const saved = localStorage.getItem('cart_items');
                if (saved) setItems(JSON.parse(saved));
                setPartyName(localStorage.getItem('cart_party_name') || '');
            } catch {
                // ignore unreadable storage
            }
            setRestored(true);
        });
    }, []);

    useEffect(() => {
        if (restored) localStorage.setItem('cart_items', JSON.stringify(items));
    }, [items, restored]);

    useEffect(() => {
        if (restored) localStorage.setItem('cart_party_name', partyName);
    }, [partyName, restored]);

    // Adding does not open the list (retailers add many items in a row): a toast confirms it and links to the list.
    const addItem = (product: SearchProduct) => {
        const qty = (items.find((item) => item.productName === product.productName)?.quantity || 0) + 1;
        setItems(prev => {
            const existing = prev.find(item => item.productName === product.productName);
            if (existing) {
                return prev.map(item =>
                    item.productName === product.productName
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        toast(`Added ${product.productName} × ${qty}`, { label: 'View list', onClick: () => setIsCartOpen(true) });
        track('order_list_add', { item_name: product.productName, item_brand: product.brandName });
    };

    const removeItem = (productName: string) => {
        setItems(prev => prev.filter(item => item.productName !== productName));
    };

    const updateQuantity = (productName: string, delta: number) => {
        setItems(prev => prev.map(item => {
            if (item.productName === productName) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const setQuantity = (productName: string, qty: number) => {
        const safeQty = Math.max(1, Math.floor(qty));
        setItems(prev => prev.map(item => {
            if (item.productName === productName) {
                return { ...item, quantity: safeQty };
            }
            return item;
        }));
    };

    const clearCart = () => {
        setItems([]);
    };

    const toggleCart = () => {
        setIsCartOpen(prev => !prev);
    };
    const openCart = () => setIsCartOpen(true);
    const replaceItems = (next: CartItem[]) => setItems(next);

    const cartTotal = items.reduce((total, item) => total + item.quantity, 0);

    return (
        <CartContext.Provider value={{
            items,
            partyName,
            isCartOpen,
            setPartyName,
            addItem,
            removeItem,
            updateQuantity,
            setQuantity,
            clearCart,
            toggleCart,
            openCart,
            replaceItems,
            cartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
