import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Building2, Clock, ArrowRight } from 'lucide-react';
import { loadSearchIndex, searchCatalog, CatalogResults } from '../../utils/catalogSearch';
import { track } from '../../utils/analytics';
import { QtyStepper } from '../Cart/QtyStepper';
import { TradeInfo, useTradeResults } from './TradeInfo';
import type { SearchProduct } from '../../types';

// Global medicine search: a full-screen sheet on phones, a centred dialog on larger screens.
// Keyboard: up/down to move, Enter to open, Esc to close. Results are grouped into brands and products.
const NO_PRODUCTS: SearchProduct[] = [];
const RECENT_KEY = 'recent_searches';
const DELAY_MS = 200;
const brandUrl = (slug: string, q?: string) => `/wholesale-medicines/pharmaceutical-brands/${slug}${q ? `?q=${encodeURIComponent(q)}` : ''}`;

const readRecent = (): string[] => {
    try {
        return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 5);
    } catch {
        return [];
    }
};
const saveRecent = (q: string) => {
    try {
        const next = [q, ...readRecent().filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 5);
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
        // storage unavailable
    }
};

type Option = { id: string; kind: 'brand' | 'product' | 'recent' | 'all'; href?: string; label: string; query?: string };

const CommandSearch: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const navigate = useNavigate();
    const inputRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<CatalogResults | null>(null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const [active, setActive] = useState(0);
    const [recent] = useState(readRecent);
    const lastTracked = useRef('');

    // Open: start loading the index, lock page scroll, focus the input; close: give focus back.
    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        loadSearchIndex().catch(() => setFailed(true));
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        inputRef.current?.focus();
        return () => {
            document.body.style.overflow = overflow;
            previous?.focus?.();
        };
    }, []);

    useEffect(() => {
        const q = query.trim();
        setActive(0);
        if (q.length < 2) {
            setResults(null);
            setLoading(false);
            return;
        }
        let cancelled = false;
        setLoading(true);
        const t = setTimeout(async () => {
            try {
                const res = await searchCatalog(q, 30);
                if (cancelled) return;
                setResults(res);
                setFailed(false);
                if (lastTracked.current !== q) {
                    lastTracked.current = q;
                    track('search', { search_term: q, results: res.products.length + res.brands.length });
                }
            } catch {
                if (!cancelled) setFailed(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(t);
        };
    }, [query]);

    const q = query.trim();
    const brands = results?.brands.filter((b) => b.slug).slice(0, 6) || [];
    const { products, stockLoaded } = useTradeResults(results?.products || NO_PRODUCTS);

    // Keyboard-navigable options, in display order.
    const options: Option[] = useMemo(() => {
        if (q.length < 2) {
            return [
                ...recent.map((r, i) => ({ id: `recent-${i}`, kind: 'recent' as const, label: r, query: r })),
                { id: 'all', kind: 'all' as const, href: '/wholesale-medicines-rajasthan', label: 'Browse all brands' },
            ];
        }
        return [
            ...brands.map((b) => ({ id: `brand-${b.slug}`, kind: 'brand' as const, href: brandUrl(b.slug), label: b.name })),
            ...products.map((p, i) => ({
                id: `product-${i}`,
                kind: 'product' as const,
                href: p.brandSlug ? brandUrl(p.brandSlug, p.productName) : `/wholesale-medicines-rajasthan?q=${encodeURIComponent(p.productName)}`,
                label: p.productName,
            })),
        ];
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q, results, recent]);

    const choose = (opt: Option) => {
        if (opt.kind === 'recent' && opt.query) {
            setQuery(opt.query);
            inputRef.current?.focus();
            return;
        }
        if (q.length >= 2) saveRecent(q);
        if (opt.href) navigate(opt.href);
        onClose();
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(options.length - 1, a + 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
        } else if (e.key === 'Enter' && e.target === inputRef.current) {
            e.preventDefault();
            if (options[active]) choose(options[active]);
            else if (q.length >= 2) {
                saveRecent(q);
                navigate(`/wholesale-medicines-rajasthan?q=${encodeURIComponent(q)}`);
                onClose();
            }
        } else if (e.key === 'Tab' && panelRef.current) {
            // Keep keyboard focus inside the dialog.
            const focusable = panelRef.current.querySelectorAll<HTMLElement>('input, button, a[href]');
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    };

    useEffect(() => {
        document.getElementById(`cmd-${options[active]?.id}`)?.scrollIntoView({ block: 'nearest' });
    }, [active, options]);

    const optionClass = (i: number) =>
        `flex items-center gap-3 w-full min-h-12 px-3 py-2 rounded-control text-left ${i === active ? 'bg-brandLight' : 'hover:bg-slate-50'}`;
    let index = -1;

    return (
        <div className="fixed inset-0 z-[90] md:bg-ink/50 md:backdrop-blur-sm md:flex md:items-start md:justify-center md:pt-[10vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Search medicines and brands"
                onKeyDown={onKeyDown}
                className="flex flex-col h-full w-full bg-white md:h-auto md:max-h-[75vh] md:max-w-2xl md:rounded-card md:shadow-overlay overflow-hidden"
            >
                <div className="flex items-center gap-2 px-3 border-b border-line">
                    <Search size={20} className="text-muted shrink-0 ml-1" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="search"
                        aria-describedby="cmd-count"
                        aria-label="Search medicines, brands or compositions"
                        placeholder="Search medicines, brands or salts…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="flex-1 h-14 px-1 text-base text-ink placeholder:text-slate-500 bg-transparent rounded-control [outline-offset:-2px]"
                        autoComplete="off"
                        enterKeyHint="search"
                    />
                    <button type="button" onClick={onClose} aria-label="Close search" className="w-11 h-11 flex items-center justify-center rounded-full text-muted hover:bg-slate-100">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <p id="cmd-count" className="sr-only" aria-live="polite">
                    {q.length >= 2 && results ? `${brands.length} brands and ${products.length} medicines found` : ''}
                </p>
                <div id="cmd-results" className="flex-1 overflow-y-auto p-2">
                    {q.length < 2 ? (
                        <>
                            {recent.length > 0 && <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">Recent searches</p>}
                            {options.map((opt) => {
                                index++;
                                const i = index;
                                return (
                                    <button type="button" key={opt.id} id={`cmd-${opt.id}`} className={optionClass(i)} onMouseEnter={() => setActive(i)} onClick={() => choose(opt)}>
                                        {opt.kind === 'recent' ? <Clock size={16} className="text-muted" aria-hidden="true" /> : <ArrowRight size={16} className="text-muted" aria-hidden="true" />}
                                        <span className="text-sm text-ink">{opt.label}</span>
                                    </button>
                                );
                            })}
                            <p className="px-3 pt-4 text-sm text-muted">Type at least 2 letters: a medicine (Dolo 650), a brand (Glenmark) or a salt (paracetamol).</p>
                        </>
                    ) : failed ? (
                        <p className="p-6 text-center text-sm text-danger">Search is unavailable right now. Please try again.</p>
                    ) : loading && !results ? (
                        <div aria-hidden="true" className="space-y-2 p-2">
                            {Array.from({ length: 5 }, (_, i) => (
                                <div key={i} className="h-12 rounded-control bg-slate-100 animate-pulse" />
                            ))}
                        </div>
                    ) : options.length === 0 ? (
                        <p className="p-6 text-center text-sm text-muted">No match for "{q}". Try fewer letters, or ask us on WhatsApp.</p>
                    ) : (
                        <>
                            {brands.length > 0 && <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">Brands</p>}
                            {brands.map((b) => {
                                index++;
                                const i = index;
                                const opt = options[i];
                                return (
                                    <button type="button" key={opt.id} id={`cmd-${opt.id}`} className={optionClass(i)} onMouseEnter={() => setActive(i)} onClick={() => choose(opt)}>
                                        <Building2 size={16} className="text-muted shrink-0" aria-hidden="true" />
                                        <span className="text-sm font-semibold text-ink">{b.name}</span>
                                        <span className="ml-auto text-xs text-muted">Price list</span>
                                    </button>
                                );
                            })}
                            {products.length > 0 && <p className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">Medicines</p>}
                            {products.map((p) => {
                                index++;
                                const i = index;
                                const opt = options[i];
                                return (
                                    <div key={opt.id} id={`cmd-${opt.id}`} className={optionClass(i)} onMouseEnter={() => setActive(i)}>
                                        <button type="button" onClick={() => choose(opt)} className="flex-1 min-w-0 text-left min-h-11">
                                            <span className="block text-sm font-semibold text-ink truncate">{p.productName}</span>
                                            <span className="block text-xs text-muted truncate mb-1">
                                                {p.brandName} · {p.packing}
                                            </span>
                                            <TradeInfo product={p} stockLoaded={stockLoaded} />
                                        </button>
                                        <QtyStepper product={p} />
                                    </div>
                                );
                            })}
                        </>
                    )}
                </div>

                <p className="hidden md:block px-4 py-2 border-t border-line text-xs text-muted">↑ ↓ to move · Enter to open · Esc to close</p>
            </div>
        </div>
    );
};

export default CommandSearch;
