import { expect, test } from '@playwright/test';
import { getSiteOrigin } from '../../app/lib/site-origin';

test.use({ javaScriptEnabled: false });

test('static HTML, social previews and indexing agree across all ten URLs', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'desktop', 'Metadata is independent of viewport');
  const origin = getSiteOrigin(process.env.PUBLIC_SITE_URL, process.env.VERCEL_ENV);
  const urls: string[] = [];
  const titles = new Set<string>();
  const slugs = ['home', 'customer-support-crm', 'cf-chat', 'cognitive-atelier', 'multi-camera-tracking'];
  for (const slug of slugs) {
    const en = slug === 'home' ? '/' : '/projects/' + slug;
    const vi = slug === 'home' ? '/vi' : '/vi' + en;
    for (const [lang, path] of Object.entries({ en, vi })) {
      const response = await page.goto(path + '?ref=share');
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const title = await page.title();
      titles.add(title);
      expect(title).toContain(lang === 'vi' ? 'Vũ Việt Dũng' : 'Vu Viet Dung');
      expect(title).toContain(await page.locator('h1').innerText());
      const description = await page.locator('meta[name=description]').getAttribute('content');
      expect(description).toEqual(await page.locator('.hero-summary, .detail-lede').textContent());
      const og = (key: string) => page.locator(`meta[property="og:${key}"]`);
      await expect(og('title')).toHaveAttribute('content', title);
      await expect(og('description')).toHaveAttribute('content', description!);
      await expect(og('locale')).toHaveAttribute('content', lang === 'vi' ? 'vi_VN' : 'en_US');
      const card = `/images/og/${lang}-${slug}.jpg`;
      const image = await request.get(card);
      expect(image.status()).toBe(200);
      expect(image.headers()['content-type']).toBe('image/jpeg');
      if (origin) {
        urls.push(origin + path);
        await expect(page.locator('meta[name=robots]')).toHaveCount(0);
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + path);
        await expect(og('url')).toHaveAttribute('content', origin + path);
        await expect(og('image')).toHaveAttribute('content', origin + card);
        for (const [locale, target] of Object.entries({ en, vi, 'x-default': en })) {
          await expect(page.locator(`link[rel=alternate][hreflang="${locale}"]`)).toHaveAttribute('href', origin + target);
        }
      } else {
        await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
        await expect(page.locator('link[rel=canonical], link[hreflang]')).toHaveCount(0);
      }
    }
  }
  expect(titles.size).toBe(10);
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const sitemap = await request.get('/sitemap.xml');
  if (origin) {
    expect(await robots.text()).toContain('Sitemap: ' + origin + '/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(sitemap.headers()['content-type']).toContain('application/xml');
    const locations = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    expect(locations.sort()).toEqual(urls.sort());
  } else {
    expect(await robots.text()).toContain('Disallow: /');
    expect(sitemap.status()).toBe(404);
  }
});

test('missing projects return localized 404 pages with usable navigation and CV', async ({ page }, info) => {
  if (info.project.name === 'phone') await page.setViewportSize({ width: 320, height: 640 });
  for (const lang of ['vi', 'en']) {
    const base = lang === 'vi' ? '/vi' : '';
    const response = await page.goto(base + '/projects/unknown-project');
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveText(base ? 'Không tìm thấy trang' : 'Page not found');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel=canonical], script')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    const cv = page.locator('.header-actions a[download]');
    await expect(cv).toBeInViewport();
    expect((await cv.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('main .action')).toHaveAttribute('href', base || '/');
    await page.locator('.language-switch').click();
    await expect(page.locator('html')).toHaveAttribute('lang', base ? 'en' : 'vi');
    expect((await page.reload())?.status()).toBe(404);
    await page.locator('main .text-action').click();
    await expect(page.locator('#projects h2').first()).toBeInViewport();
  }
});
