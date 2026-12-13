import React, { useRef, useEffect, useState } from 'react';
import { X, ShoppingBag, Send, Mail, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { useCart } from '../../context/CartContext';
import { useAccount } from '../../context/AccountContext';
import { CartItem } from './CartItem';
import { Button } from '../UI/Button';
import { SITE, openWhatsApp, telHref, displayPhone, MOBILE } from '../../config/site';
import { EMAILJS_CONFIG } from '../../constants';
import { track } from '../../utils/analytics';

// Order list flow: add items -> review here -> send by WhatsApp or as an enquiry (email) with shop name and
// drug licence number -> on-screen confirmation with a reference number.
type Sent = { ref: string; method: 'whatsapp' | 'email'; lines: number; units: number };

const newRef = () => {
    const d = new Date();
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    return `BP-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

const field = 'w-full h-12 px-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brandBlue/30 focus:border-brandBlue text-sm font-medium';
const label = 'block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1';

export const CartDrawer: React.FC = () => {
    const { isCartOpen, toggleCart, items, cartTotal, partyName, setPartyName, clearCart } = useCart();
    const { user } = useAccount();
    const drawerRef = useRef<HTMLDivElement>(null);
    const [licence, setLicence] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState<Sent | null>(null);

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

    // A logged-in retailer's shop name fills the field when it is empty.
    useEffect(() => {
        if (isCartOpen && !partyName && user?.shopName) setPartyName(user.shopName);
    }, [isCartOpen, partyName, user, setPartyName]);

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
*Drug licence:* ${licence.trim()}
${phone.trim() ? `*Mobile:* ${phone.trim()}\n` : ''}------------------------
${items.map((i) => `• ${i.productName} (${i.packing}) - *Qty: ${i.quantity}*`).join('\n')}
------------------------
*Items:* ${items.length}, *Total qty:* ${cartTotal}

Please confirm availability and dispatch.`;

    const check = (needPhone: boolean) => {
        if (!partyName.trim()) return 'Please enter your shop / hospital name.';
        if (!licence.trim()) return 'Please enter your drug licence number.';
        if (needPhone && !/^\+?[0-9 ]{10,15}$/.test(phone.trim())) return 'Please enter your mobile number so we can confirm the order.';
        return '';
    };

    const send = async (method: 'whatsapp' | 'email') => {
        const problem = check(method === 'email');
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
        setSent({ ref, method, lines: items.length, units: cartTotal });
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                        aria-hidden="true"
                    />

                    <motion.div
                        ref={drawerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="order-list-title"
                        tabIndex={-1}
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 z-[70] w-full max-w-md bg-slate-50 shadow-2xl flex flex-col h-full border-l border-white/20 outline-none"
                    >
                        <div className="flex items-center justify-between p-5 bg-white border-b border-slate-100 shadow-sm relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="bg-brandBlue/10 p-2 rounded-lg text-brandBlue" aria-hidden="true">
                                    <ShoppingBag size={20} />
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
                                <p className="text-sm text-slate-600 mb-6">
                                    {sent.lines} products, {sent.units} units, for {partyName.trim()}.
                                    {MOBILE && <> Questions? Call <a href={telHref(MOBILE)} className="text-brandBlue font-semibold underline">{displayPhone(MOBILE)}</a>.</>}
                                </p>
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
                                                <ShoppingBag size={40} className="text-slate-500" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold text-slate-800">Your order list is empty</p>
                                                <p className="text-sm text-slate-600">Open a brand price list and tap Add to start.</p>
                                            </div>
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
                                                <label htmlFor="order-licence" className={label}>Drug licence no. <span className="text-red-700">*</span></label>
                                                <input id="order-licence" type="text" className={field} value={licence} onChange={(e) => setLicence(e.target.value)} />
                                            </div>
                                            <div>
                                                <label htmlFor="order-phone" className={label}>Mobile</label>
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
                                            {sending ? 'Sending…' : 'Send as enquiry (needs mobile)'}
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
