import React, { Suspense, useEffect, useState } from 'react';
import { LoadErrorBoundary } from '../LoadErrorBoundary';
import { lazyPage } from '../../utils/load';
import { onOpenSearch } from './searchEvents';

// The search dialog's code loads only when someone opens it (Ctrl+K, "/", or a search button).
const CommandSearch = lazyPage(() => import('./CommandSearch'));

export const SearchLauncher: React.FC = () => {
    const [open, setOpen] = useState(false);
    useEffect(() => onOpenSearch(() => setOpen(true)), []);
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
            if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                setOpen(true);
            } else if (e.key === '/' && !typing) {
                e.preventDefault();
                setOpen(true);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);
    if (!open) return null;
    return (
        <LoadErrorBoundary fallback={null}>
            <Suspense fallback={null}>
                <CommandSearch onClose={() => setOpen(false)} />
            </Suspense>
        </LoadErrorBoundary>
    );
};
