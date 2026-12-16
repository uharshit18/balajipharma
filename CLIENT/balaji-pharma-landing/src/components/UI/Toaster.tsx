import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

// Short confirmations ("Added TAXIM 1GM × 2"). Call toast() from anywhere; <Toaster /> is mounted once in App.
type Toast = { id: number; message: string; action?: { label: string; onClick: () => void } };

const listeners = new Set<(t: Toast) => void>();
const clearers = new Set<() => void>();
let nextId = 1;

/** Removes every toast at once (e.g. when the order list opens, so they don't cover it). */
export const dismissToasts = () => clearers.forEach((c) => c());

export const toast = (message: string, action?: Toast['action']) => {
    const t = { id: nextId++, message, action };
    listeners.forEach((l) => l(t));
};

const SHOW_MS = 4000;

export const Toaster: React.FC = () => {
    const [toasts, setToasts] = useState<Toast[]>([]);
    useEffect(() => {
        const add = (t: Toast) => {
            setToasts((prev) => [...prev.slice(-1), t]);
            setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), SHOW_MS);
        };
        const clear = () => setToasts([]);
        listeners.add(add);
        clearers.add(clear);
        return () => {
            listeners.delete(add);
            clearers.delete(clear);
        };
    }, []);

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed z-[80] left-1/2 -translate-x-1/2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-24 w-[calc(100%-2rem)] max-w-sm flex flex-col gap-2 pointer-events-none"
        >
            {toasts.map((t) => (
                <div key={t.id} className="pointer-events-auto flex items-center gap-3 rounded-card bg-ink text-white pl-4 pr-2 py-2 shadow-lg animate-fade-in">
                    <CheckCircle2 size={18} className="text-teal-400 shrink-0" aria-hidden="true" />
                    <p className="flex-1 text-sm font-medium leading-snug">{t.message}</p>
                    {t.action && (
                        <button
                            type="button"
                            onClick={() => {
                                t.action?.onClick();
                                setToasts((prev) => prev.filter((x) => x.id !== t.id));
                            }}
                            className="shrink-0 min-h-11 px-3 rounded-control text-sm font-semibold text-blue-300 hover:text-white hover:bg-white/10"
                        >
                            {t.action.label}
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
};
