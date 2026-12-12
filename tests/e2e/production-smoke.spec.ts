import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.skip(process.env.PORTFOLIO_PRODUCTION !== '1', 'Run explicitly against the public website');

test('HTTP and www preserve the shared project URL on HTTPS', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop', 'Redirects do not depend on screen size');
  const path = '/vi/projects/cf-chat?ref=portfolio';
  for (const origin of ['http://vuvietdung.cv', 'https://www.vuvietdung.cv']) {
    const response = await request.get(origin + path, { maxRedirects: 0 });
    expect([301, 302, 307, 308]).toContain(response.status());
    expect(response.headers().location).toBe('https://vuvietdung.cv' + path);
  }
});

for (const lang of ['vi', 'en']) {
  test(`${lang}: mobile visitors can download the original PDF, switch projects and reach contact`, async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'Touch devices only');
    test.setTimeout(90000);
    const vi = lang === 'vi';
    const home = vi ? '/vi' : '/';
    const cvName = vi ? 'Tải CV tiếng Anh' : 'Download CV';
    const expected = await readFile('public/resume/vu-viet-dung-cv.pdf');
    const sha = (data: Buffer) => createHash('sha256').update(data).digest('hex');
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 });
      const response = await page.goto(home);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveText(vi ? 'Vũ Việt Dũng' : 'Vu Viet Dung');
      await expect(page.locator('.hero-role')).toContainText('Full Stack');
      await expect(page.locator('.workstation')).toHaveAttribute('data-scene-state', 'poster');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.screenshot({ path: info.outputPath(`${lang}-${width}.png`) });
      const cv = page.locator(width === 320 ? '.header-actions' : '.hero-actions')
        .getByRole('link', { name: cvName, exact: true });
      await expect(cv).toBeInViewport({ ratio: 1 });
      expect((await cv.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), cv.tap()]);
      expect(download.suggestedFilename()).toBe('vu-viet-dung-cv.pdf');
      expect(sha(await readFile(await download.path()))).toBe(sha(expected));
    }
    await page.locator('#projects a[href$="/projects/cf-chat"]').first().tap();
    await expect(page.locator('h1')).toHaveText('CF Chat');
    await page.locator('.language-switch').tap();
    await expect(page).toHaveURL(vi ? '/projects/cf-chat' : '/vi/projects/cf-chat');
    await expect(page.locator('#contribution h2')).toHaveText(vi ? 'My contribution' : 'Phần tôi thực hiện');
    await page.locator('.mobile-nav a[href$="#contact"]').tap();
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeInViewport();
  });
}
