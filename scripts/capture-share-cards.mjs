import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { projectSlugs } from '../app/lib/content-types.ts';
import { localizedPath } from '../app/lib/locale-paths.ts';

// Capture the localized headings and the original workstation illustration from the preview.
const output = 'public/images/og';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER_CHANNEL });
try {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:4173', viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce',
  });
  for (const locale of ['en', 'vi']) {
    for (const slug of ['home', ...projectSlugs]) {
      const path = localizedPath(locale, slug === 'home' ? '/' : `/projects/${slug}`);
      const response = await page.goto(path);
      if (!response.ok()) throw new Error(`Missing page: ${path}`);
      const [heading, detail] = (await page.title()).split(' | ');
      const label = await page.locator(slug === 'home' ? '.hero-location' : '.detail-header .secondary').first().innerText();
      await page.evaluate(async ({ heading, detail, label }) => {
        document.body.innerHTML = '<section><p></p><h1></h1><h2></h2></section><img src="/images/hero-poster.webp" alt="">';
        document.querySelector('p').textContent = label.split('\n')[0];
        document.querySelector('h1').textContent = heading;
        document.querySelector('h2').innerText = detail.replace(' & ', ' &\n');
        const style = document.createElement('style');
        style.textContent = `
          body { display:grid; grid-template-columns: 565px 1fr; align-items:center; height:630px;
            padding:0 48px 0 72px; background:radial-gradient(ellipse at 78% 48%,#3c245e,#0c0b14 68%); }
          p { color:var(--accent); font-size:25px; font-weight:620; margin-bottom:26px; }
          h1 { font-size:76px; font-weight:720; line-height:1.08; }
          h2 { font-size:33px; letter-spacing:-.035em; line-height:1.25; color:var(--secondary);
            margin-top:28px; max-width:490px; font-weight:540; }
          img { width:100%; }
        `;
        document.head.append(style);
        await document.images[0].decode();
        await document.fonts.ready;
      }, { heading, detail, label });
      await page.screenshot({ path: `${output}/${locale}-${slug}.jpg`, quality: 92 });
    }
  }
} finally {
  await browser.close();
}
