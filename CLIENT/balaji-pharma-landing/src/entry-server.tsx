// Build-time renderer: turns one URL into HTML. Used only by scripts/prerender.mjs.
import React from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider, HelmetServerState } from 'react-helmet-async';
import App from './App';
import { CartProvider } from './context/CartContext';
import { AccountProvider } from './context/AccountContext';
import { PageDataProvider, PageData } from './context/PageData';


export function render(url: string, pageData: PageData): Promise<{ html: string; head: string }> {
    const helmetContext: { helmet?: HelmetServerState } = {};
    return new Promise((resolve, reject) => {
        let html = '';
        const sink = new Writable({
            write(chunk, _encoding, callback) {
                html += chunk.toString();
                callback();
            },
        });
        sink.on('finish', () => {
            const h = helmetContext.helmet;
            const head = h ? [h.title, h.meta, h.link, h.script].map((part) => part.toString()).join('\n') : '';
            resolve({ html, head });
        });

        // Wait for every lazy page/section to load so the HTML is complete (no loading spinners).
        const stream = renderToPipeableStream(
            <HelmetProvider context={helmetContext}>
                <StaticRouter location={url}>
                    <PageDataProvider value={pageData}>
                        <AccountProvider>
                            <CartProvider>
                                <App />
                            </CartProvider>
                        </AccountProvider>
                    </PageDataProvider>
                </StaticRouter>
            </HelmetProvider>,
            {
                onAllReady() {
                    stream.pipe(sink);
                },
                onShellError: reject,
                onError: reject,
            },
        );
    });
}
