// GA4 events. Events always go into window.dataLayer; Google's gtag.js script is added only when
// site.config.json has analytics.ga4MeasurementId, and only once the page is idle (keeps first load fast).
// Events sent before the script arrives wait in dataLayer and are delivered when it loads.
import config from '../../site.config.json';

type Params = Record<string, string | number | boolean | undefined>;
type Gtag = (...args: unknown[]) => void;
declare global {
    interface Window {
        dataLayer?: unknown[];
        gtag?: Gtag;
    }
}

const MEASUREMENT_ID: string = (config as { analytics?: { ga4MeasurementId?: string } }).analytics?.ga4MeasurementId || '';
/** True when a GA4 Measurement ID is set (the privacy policy then mentions Google Analytics). */
export const GA4_ENABLED = Boolean(MEASUREMENT_ID);

// Same shape as Google's snippet: gtag.js expects each dataLayer entry to be an arguments object.
function gtag(..._args: unknown[]) {
    window.dataLayer = window.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
}

/** click_whatsapp, click_call, enquiry_submit, order_list_send */
export function track(event: string, params: Params = {}) {
    if (typeof window === 'undefined') return;
    gtag('event', event, { page_path: window.location.pathname, ...params });
}

let started = false;
/** Call once in the browser after the app has mounted. */
export function startAnalytics() {
    if (started || typeof window === 'undefined') return;
    started = true;
    window.gtag = window.gtag || (gtag as Gtag);

    // Calls and WhatsApp links anywhere on the site (tel: and wa.me links) are tracked from one listener.
    document.addEventListener(
        'click',
        (e) => {
            const a = (e.target as Element | null)?.closest?.('a');
            const href = a?.getAttribute('href') || '';
            if (href.startsWith('tel:')) track('click_call', { link_url: href });
            else if (href.includes('wa.me/')) track('click_whatsapp', { link_url: 'wa.me' });
        },
        { capture: true },
    );

    // The reset page's address holds a one-time token, and Google Analytics sends page addresses.
    if (!MEASUREMENT_ID || window.location.pathname === '/reset-password') return;
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID);
    const load = () => {
        const s = document.createElement('script');
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
        document.head.appendChild(s);
    };
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
    const whenLoaded = () => (idle ? idle(load, { timeout: 4000 }) : setTimeout(load, 2000));
    if (document.readyState === 'complete') whenLoaded();
    else window.addEventListener('load', whenLoaded, { once: true });
}
