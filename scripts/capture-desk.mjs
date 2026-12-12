import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { site } from '../app/content/site.ts';

const browser = await chromium.launch({
  channel: process.env.PORTFOLIO_BROWSER_CHANNEL,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, deviceScaleFactor: 1.5 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return original.call(this, type, type.startsWith('webgl') ? { ...options, preserveDrawingBuffer: true } : options);
    };
  });
  page.on('pageerror', error => console.error(error.message));
  await page.goto('http://127.0.0.1:4173/');
  await page.addStyleTag({ content: '.workstation-stage { inset: auto 0 0; width: 765px; height: 514px; }' });
  await page.locator('.workstation-canvas[data-visible=true]').waitFor({ timeout: 15000 });
  const frame = await page.locator('.workstation canvas').evaluate(canvas => ({
    data: canvas.toDataURL('image/webp', .93), width: canvas.width, height: canvas.height,
  }));
  const bytes = Buffer.from(frame.data.split(',')[1], 'base64');
  if (bytes.length < 7000) throw Error('Empty workstation frame');
  await writeFile(`public${site.scene.poster.path}`, bytes);
  console.log(frame.width, frame.height, bytes.length);
} finally {
  await browser.close();
}
