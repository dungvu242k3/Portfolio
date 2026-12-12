import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER_CHANNEL || 'msedge', headless: true });
const output = 'docs/qa/recruiter/screenshots';
await mkdir(output, { recursive: true });
for (const [locale, path] of [['en', '/'], ['vi', '/vi']]) {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`http://127.0.0.1:4173${path}`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${output}/${locale}-${width}.png`, fullPage: true });
    await page.close();
  }
}
await browser.close();
