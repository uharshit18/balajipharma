import React from 'react';

// Opening pages reliably. Moving inside the site fetches the next page's script and data in the background.
// That can fail: weak signal, a page file replaced by a newer release, or the host checking the visitor's
// browser first. So: try again, then open the same address from the server, whose ready-made page has it all.

const RELOADED = 'bp_reloaded_at';
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Opens the current address from the server. False (nothing happens) when offline or already done in the last 30 s. */
export function openFromServer(): boolean {
    try {
        if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(RELOADED)) < 30_000) return false;
        sessionStorage.setItem(RELOADED, String(Date.now()));
    } catch {
        return false; // storage blocked: without the note above this could reload for ever
    }
    window.location.reload();
    return true;
}

/** React.lazy that survives a failed download. */
export const lazyPage = <T extends React.ComponentType<any>>(load: () => Promise<{ default: T }>) =>
    React.lazy(() =>
        load()
            .catch(() => sleep(700).then(load))
            .catch((err) => {
                if (openFromServer()) return new Promise<never>(() => {}); // keep the spinner until the page reloads
                throw err; // LoadErrorBoundary shows "Try again"
            }),
    );

/** GET JSON: up to 3 tries, each with a time limit. null when the file does not exist (404). */
export async function fetchJson<T>(url: string, timeoutMs = 8_000): Promise<T | null> {
    for (let attempt = 1; ; attempt++) {
        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), timeoutMs);
        let refused = false;
        try {
            const res = await fetch(url, { signal: abort.signal });
            if (res.status === 404) return null;
            refused = res.status >= 400 && res.status < 500; // asking again gives the same answer
            if (!res.ok) throw new Error(`${url} returned ${res.status}`);
            return (await res.json()) as T;
        } catch (err) {
            if (refused || attempt === 3) throw err;
        } finally {
            clearTimeout(timer);
        }
        await sleep(attempt * 500);
    }
}
