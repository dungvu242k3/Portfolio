import { defineConfig } from '@playwright/test';

const production = process.env.PORTFOLIO_PRODUCTION === '1';
const baseURL = production ? 'https://vuvietdung.cv' : 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL, channel: process.env.PORTFOLIO_BROWSER_CHANNEL, reducedMotion: 'reduce' },
  webServer: production ? undefined : {
    command: 'npm run build && npm run preview',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
