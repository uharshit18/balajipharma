import { defineConfig, devices } from '@playwright/test';

// UI quality gates (Chunk 10): the same checks on every device class from the UI/UX audit.
// Local run against an already-running server: BASE_URL=http://127.0.0.1:4173 npm run test:ui
// Without BASE_URL the built site (dist/) is served by scripts/serve-dist.mjs, with test logins (--accounts).
// PW_CHANNEL=msedge (or chrome) uses an installed browser instead of Playwright's own Chromium.
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const channel = process.env.PW_CHANNEL || undefined;

const phone = (name: string, width: number, height: number) => ({
    name,
    use: { ...devices['Pixel 5'], viewport: { width, height }, deviceScaleFactor: 2, channel },
});
const screen = (name: string, width: number, height: number) => ({
    name,
    use: { ...devices['Desktop Chrome'], viewport: { width, height }, channel },
});

export default defineConfig({
    testDir: './tests/ui',
    timeout: 60_000,
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
    use: { baseURL, trace: 'retain-on-failure' },
    webServer: process.env.BASE_URL
        ? undefined
        : { command: 'node scripts/serve-dist.mjs 4173 --accounts', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
    projects: [
        phone('phone-320', 320, 568),
        phone('phone-360', 360, 800),
        phone('phone-375', 375, 667),
        phone('phone-390', 390, 844),
        phone('phone-412', 412, 915),
        screen('tablet-768', 768, 1024),
        screen('tablet-1024', 1024, 768),
        screen('tablet-1180', 1180, 820),
        screen('laptop-1280', 1280, 800),
        screen('laptop-1366', 1366, 768),
        screen('desktop-1440', 1440, 900),
        screen('laptop-1536', 1536, 864), // a 1920 screen at 125% Windows scaling, the most common laptop setting
        screen('desktop-1600', 1600, 900),
        screen('desktop-1680', 1680, 1050),
        screen('desktop-1920', 1920, 1080),
        screen('desktop-2560', 2560, 1440),
        screen('tablet-834', 834, 1194),
        // Header sweep over 79 widths (tests/ui/layout.spec.ts); the other specs skip this project.
        { ...screen('layout', 1280, 900), testMatch: /layout\.spec\.ts/ },
    ],
});
