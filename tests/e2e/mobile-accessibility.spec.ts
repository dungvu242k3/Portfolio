import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('mobile pages remain accessible and usable in both languages', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'Mobile audit');
  for (const language of ['/', '/vi']) {
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      const response = await page.goto(language, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const buttons = await page.locator('.site-menu a').evaluateAll(links =>
        links.map(link => link.getBoundingClientRect().toJSON()));
      expect(buttons).toHaveLength(7);
      for (const button of buttons) {
        expect(button.top).toBe(buttons[0].top);
        expect(button.height).toBe(buttons[0].height);
        expect(Math.abs(button.width - buttons[0].width)).toBeLessThan(1);
        expect(button.width).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeGreaterThanOrEqual(44);
      }
      for (const selector of ['.hero-actions .action', '.site-menu [download]']) {
        const cv = page.locator(selector);
        await expect(cv).toBeInViewport();
        const box = await cv.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(box!.width).toBeGreaterThanOrEqual(44);
      }
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations).toEqual([]);
    }
  }
});
