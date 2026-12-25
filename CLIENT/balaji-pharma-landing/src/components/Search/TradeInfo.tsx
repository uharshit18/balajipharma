import React, { useEffect, useMemo, useState } from 'react';
import { useAccount } from '../../context/AccountContext';
import { ratesHidden } from '../../config/site';
import { loadStock, applyStock, StockFeed } from '../../utils/stockFeed';
import { formatINR } from '../../utils/format';
import type { SearchProduct } from '../../types';

/** Search results with live stock and trade rate, for logged-in retailers; the plain results for everyone else. */
export function useTradeResults(products: SearchProduct[]) {
    const { canSeeTrade } = useAccount();
    const [feed, setFeed] = useState<StockFeed | null>(null);
    useEffect(() => {
        if (!canSeeTrade) setFeed(null);
        // One download serves every search; after a failure the next search asks again.
        else if (products.length) loadStock().then(setFeed).catch(() => {});
    }, [canSeeTrade, products]);
    return {
        products: useMemo(() => (canSeeTrade && feed ? applyStock(products, feed) : products), [canSeeTrade, feed, products]),
        stockLoaded: Boolean(feed),
    };
}

/** MRP for everyone; logged-in retailers also see the rate (except brands that hide it) and the stock. */
export const TradeInfo: React.FC<{ product: SearchProduct; stockLoaded: boolean }> = ({ product, stockLoaded }) => {
    const { canSeeTrade } = useAccount();
    const mrp = formatINR(product.mrp);
    const out = !product.stock || product.stock === '0';
    return (
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
            <span className="font-semibold text-ink">MRP {mrp || 'on request'}</span>
            {canSeeTrade && !ratesHidden(product.brandSlug) && (
                <span className="font-bold text-teal-800" data-trade-rate>Rate {formatINR(product.saleRate) || '—'}</span>
            )}
            {canSeeTrade && (!product.productCode ? (
                <span className="text-muted">Ask for availability</span>
            ) : !stockLoaded ? (
                <span className="text-muted">Stock —</span>
            ) : (
                <span className={`px-2 py-0.5 rounded-control font-medium ${out ? 'bg-red-50 text-red-700' : 'bg-teal-50 text-teal-800'}`}>
                    {out ? 'Out of stock' : `${product.stock} in stock`}
                </span>
            ))}
        </span>
    );
};
