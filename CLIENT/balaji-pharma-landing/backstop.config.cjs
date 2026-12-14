// Visual review of every page at 12 screen sizes with BackstopJS (github.com/garris/BackstopJS), Playwright engine.
//   npm run visual:reference   capture approved screenshots (tests/visual/reference)
//   npm run visual:test        capture again, compare, and open the side-by-side report in the browser
//   npm run visual:approve     accept the latest captures as the new reference
// Targets BASE_URL (default: the local server from `npm run serve:dist`). BACKSTOP_CHANNEL=msedge uses installed Edge.
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const CITIES = ['bhilwara', 'jaipur', 'udaipur', 'jodhpur', 'kota', 'ajmer', 'chittorgarh', 'kishangarh', 'beawar', 'bundi'];
const PAGES = [
    ['home', '/'],
    ['about', '/about'],
    ['catalogue', '/wholesale-medicines-rajasthan'],
    ['brand-abbott', '/wholesale-medicines/pharmaceutical-brands/abbott-price-list'],
    ['brand-glenmark', '/wholesale-medicines/pharmaceutical-brands/glenmark-price-list'],
    ...CITIES.map((c) => [`city-${c}`, `/pharma-distributor-${c}`]),
    ['segment-retailers', '/medical-distributor/pharmaceutical-wholesale-retailers'],
    ['segment-hospitals', '/medical-distributor/hospital-pharmaceutical-supply'],
    ['contact', '/contact'],
    ['compliance', '/compliance'],
    ['privacy', '/privacy-policy'],
    ['terms', '/terms-of-service'],
    ['returns', '/returns-policy'],
    ['login', '/login'],
    ['register', '/register'],
    ['not-found', '/wholesale-medicines/pharmaceutical-brands/abbot-price-list'],
];
const FULL_PAGE = new Set(['home', 'catalogue', 'brand-abbott']);

module.exports = {
    id: 'balaji-pharma',
    viewports: [
        { label: 'phone-320', width: 320, height: 568 },
        { label: 'phone-360', width: 360, height: 800 },
        { label: 'phone-390', width: 390, height: 844 },
        { label: 'phone-412', width: 412, height: 915 },
        { label: 'tablet-768', width: 768, height: 1024 },
        { label: 'tablet-834', width: 834, height: 1194 },
        { label: 'tablet-1024', width: 1024, height: 768 },
        { label: 'laptop-1280', width: 1280, height: 800 },
        { label: 'laptop-1366', width: 1366, height: 768 },
        { label: 'desktop-1440', width: 1440, height: 900 },
        { label: 'laptop-1536', width: 1536, height: 864 },
        { label: 'desktop-1920', width: 1920, height: 1080 },
    ],
    onBeforeScript: 'onBefore.cjs',
    onReadyScript: 'onReady.cjs',
    scenarios: [
        // First screen of every page (shows the header and the hero at each width).
        ...PAGES.map(([label, path]) => ({ label: `${label} (first screen)`, url: BASE + path, selectors: ['viewport'], delay: 400, misMatchThreshold: 0.5 })),
        // Whole page for the main pages.
        ...PAGES.filter(([label]) => FULL_PAGE.has(label)).map(([label, path]) => ({ label: `${label} (full page)`, url: BASE + path, selectors: ['document'], delay: 600, misMatchThreshold: 0.5 })),
    ],
    paths: {
        bitmaps_reference: 'tests/visual/reference',
        bitmaps_test: 'tests/visual/output/test',
        engine_scripts: 'tests/visual/scripts',
        html_report: 'tests/visual/output/report',
        ci_report: 'tests/visual/output/ci',
    },
    report: ['browser'],
    openReport: !process.env.CI, // CI=1: write the report without opening a browser
    engine: 'playwright',
    engineOptions: { browser: 'chromium', ...(process.env.BACKSTOP_CHANNEL ? { channel: process.env.BACKSTOP_CHANNEL } : {}) },
    asyncCaptureLimit: 4,
    asyncCompareLimit: 20,
};
