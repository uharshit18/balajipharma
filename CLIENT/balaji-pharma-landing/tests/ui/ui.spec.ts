import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const site = JSON.parse(fs.readFileSync('site.config.json', 'utf8')) as { hideRatesFor: string[]; footerBrands: string[] };

// Every page type on the site, checked on every device class.
const CITIES = ['bhilwara', 'jaipur', 'udaipur', 'jodhpur', 'kota', 'ajmer', 'chittorgarh', 'kishangarh', 'beawar', 'bundi'];
const PAGES = [
    { name: 'home', path: '/' },
    { name: 'about', path: '/about' },
    { name: 'catalogue', path: '/wholesale-medicines-rajasthan' },
    { name: 'brand list', path: '/wholesale-medicines/pharmaceutical-brands/abbott-price-list' },
    { name: 'brand list (long)', path: '/wholesale-medicines/pharmaceutical-brands/glenmark-price-list' },
    { name: 'brand list (sheet items)', path: '/wholesale-medicines/pharmaceutical-brands/alkem-price-list' },
    ...CITIES.map((c) => ({ name: `city ${c}`, path: `/pharma-distributor-${c}` })),
    { name: 'segment retailers', path: '/medical-distributor/pharmaceutical-wholesale-retailers' },
    { name: 'segment hospitals', path: '/medical-distributor/hospital-pharmaceutical-supply' },
    { name: 'contact', path: '/contact' },
    { name: 'compliance', path: '/compliance' },
    { name: 'privacy', path: '/privacy-policy' },
    { name: 'terms', path: '/terms-of-service' },
    { name: 'returns', path: '/returns-policy' },
    { name: 'login', path: '/login' },
    { name: 'register', path: '/register' },
    { name: 'forgot password', path: '/forgot-password' },
    { name: 'pharmacy details', path: '/welcome' },
    { name: 'reset password', path: '/reset-password' },
    { name: 'brand list (rates hidden)', path: '/wholesale-medicines/pharmaceutical-brands/healing-pharma-india-ltd-price-list' },
    { name: '404', path: '/wholesale-medicines/pharmaceutical-brands/abbot-price-list' },
];

// Never send test visits to the real Google Analytics property (and do not wait on its requests).
test.beforeEach(async ({ page }) => {
    await page.route(/google-analytics\.com|googletagmanager\.com|doubleclick\.net/, (route) => route.abort());
});

const isPhone = (page: Page) => (page.viewportSize()?.width || 0) < 768;

// Layout facts measured in the page: sideways scroll, text under 12 px, tap targets under 24 px
// (inline links inside sentences are exempt under WCAG 2.5.8), page length in screens.
async function measure(page: Page) {
    return page.evaluate(() => {
        const visible = (el: Element) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0;
        };
        const srOnly = (el: Element) => !!el.closest('.sr-only');
        const smallText: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement;
            if (!el || !n.textContent?.trim() || !visible(el) || srOnly(el) || el.closest('svg')) continue;
            if (parseFloat(getComputedStyle(el).fontSize) < 12) smallText.push(`${el.tagName} "${n.textContent.trim().slice(0, 30)}"`);
        }
        const smallTargets: string[] = [];
        document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button]').forEach((el) => {
            if (!visible(el) || srOnly(el) || el.closest('[aria-hidden=true]')) return;
            const cs = getComputedStyle(el);
            if (el.tagName === 'A' && cs.display === 'inline') return; // link inside a sentence
            const r = el.getBoundingClientRect();
            if (Math.min(r.width, r.height) < 24) smallTargets.push(`${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        });
        // Text cut off or spilling out of its box (buttons, chips, cards); scroll areas and the logo strip excluded.
        const spilled: string[] = [];
        document.querySelectorAll('main *, nav *, footer *').forEach((el) => {
            if (!visible(el) || srOnly(el) || el.closest('[aria-hidden=true], svg, [class*="overflow-x-auto"], [class*="animate-strip"], table')) return;
            const cs = getComputedStyle(el);
            if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || el.tagName === 'INPUT' || el.tagName === 'IMG') return;
            if (![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim())) return;
            if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) spilled.push(`${el.tagName} "${(el.textContent || '').trim().slice(0, 30)}" ${el.scrollWidth}>${el.clientWidth}`);
        });
        // Images that failed to load (a dead link shows the browser's broken-image icon).
        const brokenImages = [...document.images]
            .filter((img) => img.complete && img.naturalWidth === 0 && img.getAttribute('src'))
            .map((img) => img.currentSrc || img.src);
        return {
            brokenImages,
            spilled,
            // clientWidth, not innerWidth: phone browsers widen the layout viewport to fit content that overflows.
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            smallText,
            smallTargets,
            screens: +(document.documentElement.scrollHeight / window.innerHeight).toFixed(1),
        };
    });
}

for (const p of PAGES) {
    test(`${p.name}: layout, text size, tap targets, accessibility`, async ({ page }, info) => {
        // Entrance fades off, so the contrast scan always sees finished colours (not a section mid-fade).
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(p.path);
        await page.waitForLoadState('networkidle');
        // Scroll through once so lazy sections render, then back to the top.
        await page.evaluate(async () => {
            for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
                window.scrollTo(0, y);
                await new Promise((r) => setTimeout(r, 60));
            }
            window.scrollTo(0, 0);
        });
        await page.waitForTimeout(500); // let the navbar finish its colour change at the top of the page
        const m = await measure(page);
        console.log(`METRIC ${JSON.stringify({ project: info.project.name, page: p.name, ...m, smallText: m.smallText.length, smallTargets: m.smallTargets.length, spilled: m.spilled.length, brokenImages: m.brokenImages.length })}`);
        expect(m.spilled, 'no text spilling out of its box').toEqual([]);
        expect(m.brokenImages, 'every image loads').toEqual([]);
        expect(m.overflow, 'no sideways scroll').toBeLessThanOrEqual(0);
        expect(await page.evaluate(() => window.innerWidth), 'page fits the screen width').toBeLessThanOrEqual(page.viewportSize()!.width);
        expect(m.smallText, 'no text under 12 px').toEqual([]);
        expect(m.smallTargets, 'no tap target under 24 px').toEqual([]);

        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target} (${n.any[0]?.message})`)), 'no serious or critical axe violations').toEqual([]);
    });
}

// The audit's phone target: at most 7 screens on 360x800, 390x844 and 412x915 (the phones it measured).
test('home is at most 7 screens long on phones', async ({ page }) => {
    const v = page.viewportSize() || { width: 0, height: 0 };
    test.skip(!isPhone(page) || v.width < 360 || v.height < 800, 'phones from 360x800');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const { screens } = await measure(page);
    expect(screens).toBeLessThanOrEqual(7);
});

test('the order list opens from the page at every width', async ({ page }) => {
    await page.goto('/');
    const opener = isPhone(page)
        ? page.getByRole('navigation', { name: 'Quick actions' }).getByRole('button', { name: /Order list/ })
        : page.getByRole('navigation').first().getByRole('button', { name: /^Order list/ }).first();
    await expect(opener).toBeVisible();
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Your order list' });
    await expect(dialog).toBeVisible();
    // Fully on screen once it has slid in (a bottom sheet on phones, a right-hand drawer from tablets up).
    // The slide waits while the homepage is still starting up, so wait for its end, not for a fixed time.
    const v = page.viewportSize()!;
    await expect.poll(async () => { const b = (await dialog.boundingBox())!; return Math.max(b.x + b.width - v.width, b.y + b.height - v.height); }, { timeout: 3_000 }).toBeLessThanOrEqual(1);
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(v.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(v.height + 1);
    if (isPhone(page)) expect(box.width).toBeGreaterThanOrEqual(v.width - 1);
});

test('search, add two medicines, open the order list and send', async ({ page }) => {
    // WhatsApp opens in a new window: record it instead.
    await page.addInitScript(() => {
        (window as unknown as { __opened: string[] }).__opened = [];
        window.open = ((url: string) => {
            (window as unknown as { __opened: string[] }).__opened.push(String(url));
            return null;
        }) as typeof window.open;
    });
    await page.goto('/');
    await page.getByLabel('Search medicines or brands').fill('dolo');
    await page.getByLabel('Search medicines or brands').press('Enter');
    await expect(page).toHaveURL(/wholesale-medicines-rajasthan\?q=dolo/);
    const adds = page.getByRole('button', { name: /^Add .* to order list$/ });
    await expect(adds.first()).toBeVisible({ timeout: 15_000 });
    await adds.nth(0).click();
    await expect(page.getByRole('status').filter({ hasText: /^Added / }).first()).toBeVisible();
    await adds.nth(0).click(); // the first button is now a stepper; this adds the next product
    await page.getByRole('button', { name: 'View list' }).last().click();
    const dialog = page.getByRole('dialog', { name: 'Your order list' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('2 items selected')).toBeVisible();
    await dialog.getByLabel(/Shop \/ hospital name/).fill('Test Medical Store');
    await dialog.getByLabel(/^Mobile/).fill('98765 43210'); // shop name + mobile are required; the licence is optional
    await dialog.getByRole('button', { name: 'Send on WhatsApp' }).click();
    await expect(dialog.getByText('Order list ready in WhatsApp')).toBeVisible();
    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    expect(opened[0]).toContain('wa.me/');
});

test('browse by type: the catalogue lists as many medicines as the homepage tile says', async ({ page }) => {
    const { forms } = JSON.parse(fs.readFileSync('public/data/home.json', 'utf8')) as { forms: Record<string, number> };
    await page.goto('/');
    await page.getByRole('link', { name: /^Syrups/ }).click();
    await expect(page).toHaveURL(/\?type=syrups$/);
    await expect(page.getByRole('heading', { level: 1, name: /^Syrups/ })).toBeVisible();
    await expect(page.getByText(`${forms.syrups.toLocaleString('en-IN')} found`, { exact: true })).toBeVisible({ timeout: 15_000 });
    const cards = page.locator('main li h3');
    await expect(cards).toHaveCount(60);
    await page.getByRole('button', { name: /^Show more/ }).click();
    await expect(cards).toHaveCount(120);
    await page.getByRole('link', { name: 'Back to all brands' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'All brands' })).toBeVisible();
});

test('"syrup" and its short form "SYP" find the same medicines, and a lone dash changes nothing', async ({ page }) => {
    const results = async (q: string) => {
        await page.goto(`/wholesale-medicines-rajasthan?q=${encodeURIComponent(q)}`);
        await expect(page.getByText(/^[\d,]+ found$/)).toBeVisible({ timeout: 15_000 });
        await expect(page.locator('main li h3').first()).toBeVisible();
        return [await page.getByText(/^[\d,]+ found$/).innerText(), ...(await page.locator('main li h3').allInnerTexts()).sort()];
    };
    const syrups = await results('zinc syrup');
    expect(syrups).toEqual(await results('zinc syp'));
    expect(syrups.some((n) => /\bSYP\b/i.test(n)) && syrups.some((n) => /SYRUP/i.test(n))).toBe(true);
    expect(await results('dolo - 650')).toEqual(await results('dolo 650'));
});

test('the coverage map names every city inside the map, without overlaps', async ({ page }) => {
    test.skip(isPhone(page), 'phones show the city links only');
    await page.goto('/');
    const map = page.getByRole('img', { name: /^Map of Rajasthan/ });
    await map.scrollIntoViewIfNeeded();
    const problems = await map.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const names = [...el.querySelectorAll('span')].map((s) => ({ t: s.textContent, r: s.getBoundingClientRect() }));
        const out = names.filter(({ r }) => r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom).map((n) => `${n.t} outside`);
        names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
            if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 0 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 0) out.push(`${a.t} over ${b.t}`);
        }));
        return names.length === 10 ? out : [`${names.length} names`];
    });
    expect(problems).toEqual([]);
});

test('a mistyped brand URL shows the 404 page with status 404', async ({ page }) => {
    const res = await page.goto('/wholesale-medicines/pharmaceutical-brands/abbot-price-list');
    expect(res?.status()).toBe(404);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);
});

// A tap on a brand must open its page even when a background download fails: a page file replaced by a newer
// release (404), a weak signal, or the host's browser check (403). Before, the whole site went blank.
for (const [what, files, status] of [
    ['the page file is gone after a release', /assets\/BrandPriceList-.*\.js/, 404],
    ['the host refuses background files', /\/(assets|data)\/.*\.(js|json)$/, 403],
    ['the price data cannot be fetched', /data\/brands\/.*\.json/, 0],
] as const) {
    test(`a brand opens although ${what}`, async ({ page }) => {
        await page.goto('/wholesale-medicines-rajasthan');
        await page.waitForLoadState('load');
        let fromServer = false;
        page.on('request', (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) fromServer = true; });
        await page.route(files, (route) => (fromServer ? route.continue() : status ? route.fulfill({ status, body: '' }) : route.abort()));
        await page.locator('main a[href$="/cipla-price-list"]').first().click();
        await expect(page.getByRole('heading', { level: 1, name: /^Cipla/ })).toBeVisible({ timeout: 15_000 });
        await expect(page.locator('main tbody tr:not([aria-hidden])').first()).toBeVisible();
    });
}

test('a page that cannot load says so and does not reload for ever', async ({ page }) => {
    await page.goto('/contact');
    await page.waitForLoadState('networkidle');
    let reloads = 0;
    page.on('request', (r) => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) reloads++; });
    await page.route(/assets\/About-.*\.js/, (route) => route.abort());
    await page.locator('footer a[href="/about"]').first().click();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    expect(reloads).toBe(1);
    await page.locator('footer a[href="/privacy-policy"]').click();
    await expect(page.getByRole('heading', { level: 1, name: /Privacy/ })).toBeVisible();
});

test('Ctrl+K opens the medicine search', async ({ page }) => {
    test.skip(isPhone(page), 'keyboard shortcut is for keyboards');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Search medicines and brands' });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Search medicines or brands').fill('glenmark');
    await expect(dialog.getByRole('button', { name: /Glenmark/ }).first()).toBeVisible({ timeout: 15_000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
});

// Creates a throwaway retailer and leaves the page logged in.
async function signUp(page: Page, tag: string) {
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await page.goto('/');
    const ok = await page.evaluate(async ({ stamp, tag }) => {
        const r = await fetch('/api/auth/sign-up/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Width Test', shopName: 'Width Test Medicos', phone: '9876543210', email: `${tag}-${stamp}@example.test`, password: `Wt-${stamp}` }),
        });
        localStorage.setItem('bp_signed_in', '1'); // what the login form does: the site then checks the session on load
        return r.ok;
    }, { stamp, tag });
    expect(ok, 'test retailer signed up').toBeTruthy();
}

test('logged in, a brand price list still fits the phone width', async ({ page }) => {
    test.skip(!isPhone(page), 'the extra trade columns scroll inside the table on phones');
    await signUp(page, 'width');
    await page.goto('/wholesale-medicines/pharmaceutical-brands/glenmark-price-list');
    // Phones: stock under the product name, trade rate under the MRP (no extra columns).
    await expect(page.locator('[data-trade-rate]:visible').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/ in stock$|^Out of stock$/).first()).toBeVisible();
    const { scrollW, clientW } = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth }));
    expect(scrollW, 'no sideways scrolling with the trade columns').toBeLessThanOrEqual(clientW);
});

// Owner's rule (25 Dec 2026): every search shows MRP, trade rate and stock to logged-in retailers;
// brands in hideRatesFor show MRP and stock only. Logged out: MRP only.
test('both searches show MRP, rate and stock, and no rate for the hidden brands', async ({ page }) => {
    const docs = JSON.parse(fs.readFileSync('dist/data/search-docs.json', 'utf8')) as { groups: [string, string][]; products: [number, string, string, number, string][] };
    const pick = (slug: string) => docs.products.find((p) => docs.groups[p[0]][0] === slug && p[3] > 0 && p[4] && p[1].length > 6)![1];
    const cases = [{ slug: 'glenmark-price-list', rate: true }, ...site.hideRatesFor.map((slug) => ({ slug, rate: false }))].map((c) => ({ ...c, name: pick(c.slug), brand: docs.groups.find((g) => g[0] === c.slug)![1] }));
    const check = async (loggedIn: boolean) => {
        await page.goto('/wholesale-medicines-rajasthan');
        await page.waitForLoadState('networkidle');
        for (const where of ['page', 'pop-up']) {
            if (where === 'pop-up') await page.getByRole('button', { name: /search/i }).filter({ visible: true }).first().click();
            const dialog = page.getByRole('dialog', { name: 'Search medicines and brands' });
            const box = where === 'page' ? page.getByLabel('Search brands or products') : dialog.getByLabel('Search medicines or brands');
            for (const c of cases) {
                await box.fill(c.name);
                const rows = where === 'page' ? page.locator('main li') : dialog.locator('[id^="cmd-product-"]');
                const row = rows.filter({ hasText: c.name }).filter({ hasText: c.brand }).first();
                await expect(row, `${where}: ${c.name}`).toContainText(/MRP ₹/, { timeout: 15_000 });
                if (loggedIn) await expect(row).toContainText(/\d+ in stock|Out of stock/, { timeout: 15_000 });
                else await expect(row).not.toContainText(/in stock|Out of stock/i);
                await expect(row.locator('[data-trade-rate]')).toHaveCount(loggedIn && c.rate ? 1 : 0);
                if (loggedIn && c.rate) await expect(row).toContainText(/Rate ₹/);
            }
            const { over } = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
            expect(over, 'no sideways scrolling').toBeLessThanOrEqual(0);
        }
    };
    await check(false);
    await signUp(page, 'search');
    await check(true);
});

// Owner's rule (1 Jan 2027): products that billing keeps in the Common group show under their real company.
test('a medicine from the Common group is on its company page, with stock; there is no Common page', async ({ page }) => {
    await page.goto('/wholesale-medicines-rajasthan?q=ecosprin');
    await expect(page.locator('main li').filter({ hasText: 'ECOSPRIN' }).first().getByRole('link', { name: 'USV' })).toBeVisible({ timeout: 15_000 });
    await page.goto('/wholesale-medicines-rajasthan?q=karlop'); // company not known: no company is named
    await expect(page.locator('main li').filter({ hasText: 'KARLOP' }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('main li').filter({ hasText: 'KARLOP' }).first().getByRole('link')).toHaveCount(0);
    expect((await page.goto('/wholesale-medicines/pharmaceutical-brands/coman-price-list'))!.status()).toBe(404); // Vercel redirects it
    await signUp(page, 'common');
    await page.goto('/wholesale-medicines/pharmaceutical-brands/usv-price-list');
    await expect(page.getByRole('img', { name: 'USV logo' })).toBeVisible();
    await expect(page.getByText(/ in stock$|^Out of stock$/).filter({ visible: true }).first()).toBeVisible({ timeout: 15_000 });
});

// Owner's rule (23 Dec 2026): the brands in site.config.json hideRatesFor show MRP and stock, never the trade rate.
test('brands with hidden trade rates show MRP and stock only, logged in or not', async ({ page }) => {
    for (const slug of site.hideRatesFor) {
        await page.goto(`/wholesale-medicines/pharmaceutical-brands/${slug}`);
        await expect(page.getByRole('table')).toContainText('₹');
        await expect(page.getByRole('link', { name: 'Login for live stock' })).toBeVisible();
    }
    // A list saved before the rule still holds the old trade rate: it must not show either.
    await page.addInitScript((brandSlug) => {
        localStorage.setItem('cart_items', JSON.stringify([{ productCode: 'X', productName: 'Old item', packing: '10', brandName: 'Healing Pharma', brandSlug, mrp: 123, saleRate: 45, quantity: 1 }]));
    }, site.hideRatesFor[0]);
    await signUp(page, 'hidden');
    for (const slug of site.hideRatesFor) {
        await page.goto(`/wholesale-medicines/pharmaceutical-brands/${slug}`);
        await expect(page.getByText(/ in stock$|^Out of stock$/).filter({ visible: true }).first()).toBeVisible({ timeout: 15_000 });
        await expect(page.getByRole('table')).toContainText('₹');
        await expect(page.getByRole('columnheader', { name: 'Net rate' })).toHaveCount(0);
        await expect(page.locator('[data-trade-rate]')).toHaveCount(0);
    }
    await page.getByRole('button', { name: /^Order list/ }).filter({ visible: true }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Your order list' });
    await expect(dialog.getByText('Old item')).toBeVisible();
    await expect(dialog).toContainText('MRP ₹123');
    await expect(dialog).not.toContainText('₹45');
});

test('home shows the Google rating bar and the footer lists only the chosen brands', async ({ page }) => {
    await page.route('**/api/google-rating', (route) => route.fulfill({ json: { rating: 4.9, count: 31, url: 'https://maps.google.com/?cid=1' } }));
    await page.goto('/');
    const bar = page.getByRole('region', { name: 'Google rating' });
    await expect(bar.getByRole('img', { name: 'Rated 4.9 out of 5 on Google' })).toBeVisible();
    await expect(bar.getByRole('link', { name: '31 reviews on Google Maps' })).toHaveAttribute('href', 'https://maps.google.com/?cid=1');
    const brandLinks = page.locator('footer a[href*="/pharmaceutical-brands/"]');
    expect(await brandLinks.evaluateAll((els) => els.map((a) => a.getAttribute('href')!.split('/').pop()))).toEqual(site.footerBrands);
});

test('Google and Facebook buttons lead to the provider, and a refusal is explained', async ({ page }) => {
    await page.route(/accounts\.google\.com|www\.facebook\.com/, (r) => r.fulfill({ contentType: 'text/html', body: '<h1>provider</h1>' }));
    for (const path of ['/login', '/register']) {
        await page.goto(path);
        const buttons = page.getByRole('button', { name: /^Continue with (Google|Facebook)$/ });
        test.skip((await buttons.count()) === 0, 'no Google / Facebook keys on this server');
        const label = await buttons.first().innerText();
        await buttons.first().click();
        await page.waitForURL(label.includes('Google') ? /accounts\.google\.com/ : /facebook\.com/);
        expect(decodeURIComponent(page.url())).toMatch(/\/api\/auth\/callback\/(google|facebook)/);
    }
    await page.goto('/login?next=%2Faccount&error=account_not_linked');
    await expect(page.getByRole('alert').filter({ hasText: 'already has an account here' })).toBeVisible();
});

test('pharmacy details after a first login: can be skipped or saved', async ({ page }) => {
    await signUp(page, 'welcome');
    await page.goto('/welcome?next=%2Faccount');
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.waitForURL('**/account');
    await page.getByRole('link', { name: 'Edit pharmacy details' }).click();
    const shop = page.getByLabel(/Pharmacy \/ shop name/);
    await expect(shop).toHaveValue('Width Test Medicos');
    await shop.fill('Renamed Medicos');
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForURL((u) => u.pathname !== '/welcome');
    await page.goto('/account');
    await expect(page.getByText('Renamed Medicos')).toBeVisible();
});

test('the SEO page shows progress and the log, and its tables fit the screen', async ({ page }) => {
    const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const days = Array.from({ length: 120 }, (_, i) => ({ date: day(122 - i), clicks: i >= 92 ? 2 : 1, impressions: 70, position: 8 }));
    await page.route('**/api/seo', (route) => route.fulfill({ json: {
        days,
        latest: { date: today, at: new Date().toISOString(), searches: [['wholesale medicine market in jaipur', 1, 1360, 11.1, 12.4]], sitemap: { lastRead: null, errors: 0 }, inspectError: '', unchecked: 0 },
        history: [{ date: today, indexed: 56, total: 160 }],
        notIndexed: [{ path: '/wholesale-medicines/pharmaceutical-brands/galcare-pharmaceutical-pvt-ltd-price-list', state: 'URL is unknown to Google', crawledAt: null }],
        events: [{ date: today, text: '7 pages now in Google: duphar, e merck' }],
        error: '',
        account: '',
    } }));
    await page.goto('/admin/seo');
    await expect(page.getByText('56 of 160')).toBeVisible();
    await expect(page.getByText('from 28', { exact: false }).first()).toBeVisible(); // 56 clicks, 28 before
    await expect(page.getByText('7 pages now in Google: duphar, e merck')).toBeVisible();
    await expect(page.getByText('Google has not found it yet')).toBeVisible();
    const cutOff = await page.locator('main table, #root table').evaluateAll((ts) => ts.filter((t) => t.parentElement!.scrollWidth > t.parentElement!.clientWidth + 1).length);
    expect(cutOff).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
});

test('forgot password: ask for a link, and an old link is explained', async ({ page }) => {
    await page.route('**/api/auth/request-password-reset', (route) => route.fulfill({ json: { status: true } }));
    await page.goto('/login');
    await page.getByRole('link', { name: 'Forgot your password?' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toBeVisible(); // the login form has an Email field too
    await page.getByLabel('Email').fill('someone@example.test');
    await page.getByRole('button', { name: 'Send reset link' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'someone@example.test' })).toBeVisible();

    await page.route('**/api/auth/reset-password', (route) => route.fulfill({ status: 400, json: { message: 'Invalid token' } }));
    await page.goto('/reset-password#token=old');
    await page.getByLabel('New password').fill('A-new-password');
    await page.getByRole('button', { name: 'Save new password' }).click();
    await expect(page.getByRole('alert')).toContainText('expired or was already used');
});

test('login on a slow connection: an early press never puts the password in the address', async ({ page }) => {
    await page.route(/\/assets\/.*\.js/, async (route) => {
        await new Promise((r) => setTimeout(r, 1500));
        await route.continue();
    });
    await page.route('**/api/auth/sign-in/email', (route) => route.fulfill({ status: 401, json: { message: 'Invalid email or password' } }));
    await page.goto('/login', { waitUntil: 'commit' });
    await page.getByLabel('Email').fill('someone@example.test');
    await page.getByLabel('Password').fill('Typed-early-1');
    await page.getByLabel('Password').press('Enter');
    const sent = page.waitForRequest('**/api/auth/sign-in/email');
    await page.getByRole('button', { name: 'Log in' }).click(); // waits until the button works
    expect((await sent).postDataJSON()).toEqual({ email: 'someone@example.test', password: 'Typed-early-1' });
    expect(page.url()).not.toContain('?');
});
