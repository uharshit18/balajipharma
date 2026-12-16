import React, { useRef, useEffect, useState } from 'react';
import { X, ClipboardList, Send, Mail, CheckCircle2, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { useCart } from '../../context/CartContext';
import { useAccount } from '../../context/AccountContext';
import { CartItem } from './CartItem';
import { Button } from '../UI/Button';
import { dismissToasts } from '../UI/Toaster';
import { SITE, openWhatsApp, telHref, displayPhone, MOBILE, formatDateTimeIST } from '../../config/site';
import type { CartItem as CartItemType } from '../../context/CartContext';
import { EMAILJS_CONFIG } from '../../constants';
import { track } from '../../utils/analytics';

// Order list flow: add items -> review here -> send by WhatsApp or as an enquiry (email) with shop name and
// drug licence number -> on-screen confirmation with a reference number.
type Sent = { ref: string; method: 'whatsapp' | 'email'; lines: number; units: number; items: CartItemType[] };
// The last order sent from this device, for "Repeat last order".
type LastOrder = { at: string; items: CartItemType[] };
const LAST_ORDER_KEY = 'last_order';
const readLastOrder = (): LastOrder | null => {
    try {
        const v = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null');
        return v && Array.isArray(v.items) && v.items.length ? v : null;
    } catch {
        return null;
    }
};

const newRef = () => {
    const d = new Date();
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    return `BP-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

const field = 'w-full h-12 px-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brandBlue/30 focus:border-brandBlue text-sm font-medium';
const label = 'block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1';

export const CartDrawer: React.FC = () => {
    const { isCartOpen, toggleCart, items, cartTotal, partyName, setPartyName, clearCart, replaceItems } = useCart();
    const { user } = useAccount();
    const drawerRef = useRef<HTMLDivElement>(null);
    const [licence, setLicence] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState<Sent | null>(null);
    const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);
    // Phones: a bottom sheet with two heights (half and full). Tablets and desktops: a right-hand drawer.
    // Decided while rendering (the list only renders in the browser, after a tap), so the first frame
    // already slides the right way.
    const isPhone = isCartOpen && typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
        if (!isCartOpen) return;
        dismissToasts(); // "Added …" confirmations would cover the order list
        setLastOrder(readLastOrder());
        setExpanded(items.length > 2);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCartOpen]);

    // Licence and mobile are remembered on this device, like the shop name.
    useEffect(() => {
        try {
            setLicence(localStorage.getItem('cart_licence') || '');
            setPhone(localStorage.getItem('cart_phone') || '');
        } catch {
            // ignore unreadable storage
        }
    }, []);
    useEffect(() => {
        try {
            localStorage.setItem('cart_licence', licence);
            localStorage.setItem('cart_phone', phone);
        } catch {
            // ignore
        }
    }, [licence, phone]);

    // A logged-in retailer's shop name, mobile and licence fill the fields when they are empty.
    useEffect(() => {
        if (!isCartOpen || !user) return;
        if (!partyName && user.shopName) setPartyName(user.shopName);
        if (!phone && user.phone) setPhone(user.phone);
        if (!licence && user.drugLicence) setLicence(user.drugLicence);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCartOpen, user]);

    // Close on click outside and on Escape; move focus into the dialog when it opens.
    useEffect(() => {
        if (!isCartOpen) return;
        const onMouse = (event: MouseEvent) => {
            if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) toggleCart();
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') toggleCart();
        };
        document.addEventListener('mousedown', onMouse);
        document.addEventListener('keydown', onKey);
        const t = setTimeout(() => drawerRef.current?.focus(), 50);
        return () => {
            document.removeEventListener('mousedown', onMouse);
            document.removeEventListener('keydown', onKey);
            clearTimeout(t);
        };
    }, [isCartOpen, toggleCart]);

    const close = () => {
        toggleCart();
        setSent(null);
        setError('');
    };

    const orderText = (ref: string) =>
        `*ORDER LIST ${ref}*
*Shop:* ${partyName.trim()}
${licence.trim() ? `*Drug licence:* ${licence.trim()}\n` : ''}*Mobile:* ${phone.trim()}
------------------------
${items.map((i) => `• ${i.productName} (${i.packing}) - *Qty: ${i.quantity}*`).join('\n')}
------------------------
*Items:* ${items.length}, *Total qty:* ${cartTotal}

Please confirm availability and dispatch.`;

    // Shop name and mobile are required (owner's rule); the drug licence is optional.
    const check = () => {
        if (!partyName.trim()) return 'Please enter your shop / hospital name.';
        if (!/^\+?[0-9 ]{10,15}$/.test(phone.trim())) return 'Please enter your mobile number so we can confirm the order.';
        return '';
    };

    const send = async (method: 'whatsapp' | 'email') => {
        const problem = check();
        setError(problem);
        if (problem || items.length === 0) return;
        const ref = newRef();
        const text = orderText(ref);
        if (method === 'whatsapp') {
            openWhatsApp(text);
        } else {
            setSending(true);
            try {
                await emailjs.send(
                    EMAILJS_CONFIG.SERVICE_ID,
                    EMAILJS_CONFIG.TEMPLATE_ID,
                    {
                        subject: `[Order list ${ref}] ${partyName.trim()}`,
                        message: text.replace(/\*/g, ''),
                        from_name: partyName.trim(),
                        reply_to: user?.email || '',
                        to_email: SITE.email,
                    },
                    EMAILJS_CONFIG.PUBLIC_KEY,
                );
            } catch {
                setSending(false);
                setError('The order list could not be sent. Please try WhatsApp, or call us.');
                return;
            }
            setSending(false);
        }
        track('order_list_send', { method, items: items.length, quantity: cartTotal });
        try {
            localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ at: new Date().toISOString(), items }));
        } catch {
            // storage unavailable: no repeat order on this device
        }
        setSent({ ref, method, lines: items.length, units: cartTotal, items });
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    <m.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                        aria-hidden="true"
                    />

                    <m.div
                        ref={drawerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="order-list-title"
                        tabIndex={-1}
                        initial={isPhone ? { y: '100%' } : { x: '100%' }}
                        animate={isPhone ? { y: 0 } : { x: 0 }}
                        exit={isPhone ? { y: '100%' } : { x: '100%' }}
                        transition={{ type: 'tween', ease: 'easeOut', duration: 0.25 }}
                        className={`fixed z-[70] bg-surface-alt shadow-overlay flex flex-col outline-none inset-x-0 bottom-0 rounded-t-card transition-[height] duration-base ${expanded ? 'h-[92dvh]' : 'h-[60dvh]'} md:inset-x-auto md:right-0 md:top-0 md:h-full md:w-full md:max-w-md md:rounded-none`}
                    >
                        {/* Phones: handle that switches the sheet between half and full height */}
                        <button
                            type="button"
                            onClick={() => setExpanded((e) => !e)}
                            aria-label={expanded ? 'Make the order list smaller' : 'Make the order list full height'}
                            className="md:hidden flex items-center justify-center gap-1 h-8 text-muted rounded-t-card bg-white"
                        >
                            <span className="w-10 h-1 rounded-full bg-slate-300" aria-hidden="true" />
                            {expanded ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
                        </button>
                        <div className="flex items-center justify-between px-4 py-3 md:p-5 bg-white border-b border-line relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="bg-brandLight p-2 rounded-control text-brandBlue" aria-hidden="true">
                                    <ClipboardList size={20} />
                                </div>
                                <div>
                                    <h2 id="order-list-title" className="text-lg font-bold text-slate-900">Your order list</h2>
                                    <p className="text-xs text-slate-600">{cartTotal} items selected</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Close order list"
                                className="w-12 h-12 flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {sent ? (
                            <div className="flex-1 overflow-y-auto p-6 text-center" role="status">
                                <CheckCircle2 size={56} className="mx-auto text-green-600 mb-4" aria-hidden="true" />
                                <h3 className="text-xl font-bold text-slate-900 mb-2">
                                    {sent.method === 'email' ? 'Order list sent' : 'Order list ready in WhatsApp'}
                                </h3>
                                <p className="text-slate-700 mb-4">
                                    {sent.method === 'email'
                                        ? 'We have received your order list and will confirm availability and dispatch.'
                                        : 'WhatsApp has opened with your order list. Press send in WhatsApp to place it.'}
                                </p>
                                <p className="mb-1 text-sm text-slate-600">Reference</p>
                                <p className="mb-4 font-mono text-lg font-bold text-slate-900">{sent.ref}</p>
                                <p className="text-sm text-slate-600 mb-4">
                                    {sent.lines} products, {sent.units} units, for {partyName.trim()}.
                                    {MOBILE && <> Questions? Call <a href={telHref(MOBILE)} className="text-brandBlue font-semibold underline">{displayPhone(MOBILE)}</a>.</>}
                                </p>
                                <ul className="mb-4 text-left text-sm bg-white rounded-card border border-line divide-y divide-line">
                                    {sent.items.map((i) => (
                                        <li key={i.productName} className="flex justify-between gap-3 px-3 py-2">
                                            <span className="text-ink">{i.productName}</span>
                                            <span className="font-semibold tabular-nums text-ink">× {i.quantity}</span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-xs text-muted mb-6">Next time, open the order list and tap "Repeat last order" to start from this list.</p>
                                <div className="flex flex-col gap-3">
                                    <Button fullWidth size="lg" onClick={() => { clearCart(); close(); }}>
                                        Clear list and close
                                    </Button>
                                    <Button fullWidth size="lg" variant="outline" onClick={() => setSent(null)}>
                                        Back to the list
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                    {items.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                                            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center" aria-hidden="true">
                                                <ClipboardList size={40} className="text-slate-500" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold text-slate-800">Your order list is empty</p>
                                                <p className="text-sm text-slate-600">Search a medicine or open a brand price list and tap Add.</p>
                                            </div>
                                            {lastOrder && (
                                                <Button
                                                    size="md"
                                                    onClick={() => replaceItems(lastOrder.items)}
                                                    className="flex items-center gap-2"
                                                >
                                                    <RotateCcw size={18} aria-hidden="true" />
                                                    Repeat last order ({lastOrder.items.length} products, {formatDateTimeIST(lastOrder.at).split(',')[0]})
                                                </Button>
                                            )}
                                            <Button variant="outline" size="md" onClick={close}>
                                                Continue browsing
                                            </Button>
                                        </div>
                                    ) : (
                                        items.map((item) => <CartItem key={item.productName} item={item} />)
                                    )}
                                </div>

                                {items.length > 0 && (
                                    <div className="p-5 bg-white border-t border-slate-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] relative z-10 space-y-3">
                                        <div>
                                            <label htmlFor="order-shop" className={label}>Shop / hospital name <span className="text-red-700">*</span></label>
                                            <input id="order-shop" type="text" autoComplete="organization" placeholder="e.g. Neo Medical / City Hospital" className={field} value={partyName} onChange={(e) => setPartyName(e.target.value)} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="order-licence" className={label}>Drug licence no. <span className="font-normal normal-case text-slate-500">(optional)</span></label>
                                                <input id="order-licence" type="text" className={field} value={licence} onChange={(e) => setLicence(e.target.value)} />
                                            </div>
                                            <div>
                                                <label htmlFor="order-phone" className={label}>Mobile <span className="text-red-700">*</span></label>
                                                <input id="order-phone" type="tel" autoComplete="tel" inputMode="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} />
                                            </div>
                                        </div>
                                        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                                        <Button
                                            fullWidth
                                            size="lg"
                                            onClick={() => send('whatsapp')}
                                            className="!bg-[#1a7f42] hover:!bg-[#166b37] !border-0 flex items-center justify-center gap-2"
                                        >
                                            <Send size={18} aria-hidden="true" />
                                            Send on WhatsApp
                                        </Button>
                                        <Button fullWidth size="lg" variant="outline" onClick={() => send('email')} disabled={sending} className="flex items-center justify-center gap-2">
                                            <Mail size={18} aria-hidden="true" />
                                            {sending ? 'Sending…' : 'Send as enquiry'}
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </m.div>
                </>
            )}
        </AnimatePresence>
    );
};
