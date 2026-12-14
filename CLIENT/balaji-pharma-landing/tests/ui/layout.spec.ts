import { test, expect, Page } from '@playwright/test';

// Header layout at every width: no overlapping items, no label broken onto a second line, nothing past the
// screen edge. Runs once (in the "layout" project) and sweeps widths with page.setViewportSize.
// Widths: every 32 px from 320 to 2560, plus common laptop/desktop sizes (Windows scaling: 1536 = 1920 at 125%).
const WIDTHS = [...new Set([...Array.from({ length: 71 }, (_, i) => 320 + i * 32), 1280, 1366, 1440, 1536, 1600, 1680, 1920, 2560])].sort((a, b) => a - b);
// One page per navbar style: transparent over a photo, solid navy, always white.
const PAGES = ['/', '/wholesale-medicines/pharmaceutical-brands/abbott-price-list', '/contact'];

test.beforeEach(async ({ page }) => {
    await page.route(/google-analytics\.com|googletagmanager\.com|doubleclick\.net/, (route) => route.abort());
});

async function headerProblems(page: Page) {
    return page.evaluate(() => {
        const problems: string[] = [];
        const nav = document.querySelector('body nav') as HTMLElement; // the site header is the first <nav>
        const row = nav.querySelector(':scope > div > div') as HTMLElement;
        const vw = document.documentElement.clientWidth;
        const visible = (el: Element) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only');
        };
        const label = (el: Element) => `${el.tagName}"${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)}"`;

        if (row.scrollWidth > row.clientWidth + 1) problems.push(`header row overflows (${row.scrollWidth} > ${row.clientWidth})`);

        // Items: every visible link, button, kbd and text label in the header row.
        const items = [...row.querySelectorAll('a, button, kbd, span, img')].filter(visible).filter((el) => {
            if (el.tagName === 'SPAN') return !!el.textContent?.trim() && !el.querySelector('span') && !el.closest('a, button')?.matches('[class*="absolute"]');
            return true;
        });
        for (const el of items) {
            const r = el.getBoundingClientRect();
            if (r.left < -1 || r.right > vw + 1) problems.push(`${label(el)} goes past the screen edge (${Math.round(r.left)}-${Math.round(r.right)} of ${vw})`);
        }
        // Text must stay on one line: a text node whose line boxes have different tops has wrapped.
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement!;
            if (!n.textContent?.trim() || !visible(el)) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
            if (tops.size > 1) problems.push(`"${n.textContent.trim()}" wraps onto ${tops.size} lines`);
        }
        // No two separate controls may overlap (a badge inside its own button is fine).
        const controls = [...row.querySelectorAll('a, button')].filter(visible);
        for (let i = 0; i < controls.length; i++) {
            for (let j = i + 1; j < controls.length; j++) {
                const a = controls[i], b = controls[j];
                if (a.contains(b) || b.contains(a)) continue;
                const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
                const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
                const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
                if (ox > 1 && oy > 1) problems.push(`${label(a)} overlaps ${label(b)} by ${Math.round(ox)}px`);
            }
        }
        return problems;
    });
}

for (const path of PAGES) {
    test(`header fits at every width: ${path}`, async ({ page }, info) => {
        test.skip(info.project.name !== 'layout', 'width sweep runs once, in the layout project');
        test.setTimeout(240_000);
        const failures: string[] = [];
        await page.setViewportSize({ width: WIDTHS[0], height: 900 });
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        for (const width of WIDTHS) {
            await page.setViewportSize({ width, height: 900 });
            for (const state of ['top', 'scrolled'] as const) {
                await page.evaluate((y) => window.scrollTo(0, y), state === 'top' ? 0 : 400);
                await page.waitForTimeout(350); // the header changes size and colour on scroll
                for (const p of await headerProblems(page)) failures.push(`${width}px ${state}: ${p}`);
            }
        }
        expect(failures, failures.slice(0, 20).join('\n')).toEqual([]);
    });
}
