import { expect, test } from '@playwright/test';

const cases = [
  {
    slug: 'customer-support-crm',
    en: 'Customer support CRM',
    vi: 'CRM chăm sóc khách hàng',
    url: 'https://truonghocso.edu.vn/',
    images: 0,
  },
  { slug: 'cf-chat', en: 'CF Chat', vi: 'CF Chat', images: 1 },
  {
    slug: 'cognitive-atelier',
    en: 'Cognitive Atelier',
    vi: 'Cognitive Atelier',
    url: 'https://cognitive-atelier-omega.vercel.app/',
    images: 3,
  },
  {
    slug: 'multi-camera-tracking',
    en: 'Multi-camera tracking',
    vi: 'Theo dõi đa camera',
    url: 'https://github.com/dungvu242k3/Intelligent-Multi-Camera-Person-Tracking-Video-Search-System',
    images: 0,
  },
] as const;

for (const item of cases) {
  test(`${item.slug} opens from home and shows contributions and evidence in both languages`, async ({ page }) => {
    await page.goto('/vi');
    await page.locator('#projects article').getByRole('link', { name: item.vi, exact: true }).click();
    await expect(page).toHaveURL(`/vi/projects/${item.slug}`);
    await expect(page.getByRole('heading', { name: item.vi, level: 1 })).toBeVisible();

    await page.getByRole('link', { name: 'Xem phần tôi thực hiện', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Phần tôi thực hiện' })).toBeInViewport();
    await expect(page.locator('#contribution li')).toHaveCount(3);

    const evidence = page.locator('#evidence');
    await expect(evidence.getByRole('heading', { name: 'Bằng chứng dự án' })).toBeVisible();
    await expect(evidence.getByRole('img')).toHaveCount(item.images);
    for (const figure of await evidence.locator('figure.evidence-item').all()) {
      const imagePath = await figure.getByRole('img').getAttribute('src');
      const linkPath = await figure.getByRole('link').getAttribute('href');
      expect(linkPath).toBe(imagePath);
      const image = await page.request.get(imagePath!);
      expect(image.ok()).toBe(true);
      expect(image.headers()['content-type']).toMatch(/^image\//);
    }
    if ('url' in item) {
      await expect(page.locator(`main a[href="${item.url}"]`).first()).toBeVisible();
    }
    if (item.slug === 'cf-chat') {
      await expect(evidence.getByText('Ảnh bản thiết kế')).toBeVisible();
    }
    if (item.slug === 'customer-support-crm') {
      await expect(evidence.getByText(/CRM chăm sóc khách hàng dùng trong nội bộ/)).toBeVisible();
    }

    await page.getByRole('link', { name: 'English (EN)', exact: true }).click();
    await expect(page).toHaveURL(`/projects/${item.slug}#contribution`);
    await expect(page.getByRole('heading', { name: item.en, level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'My contribution' })).toBeInViewport();
    const response = await page.reload();
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#evidence')).toContainText('Project evidence');
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(page.viewportSize()!.width);
  });
}

test('project detail stays readable at 320px with JavaScript disabled', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', '320px phone only');
  const context = await browser.newContext({ viewport: { width: 320, height: 700 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/vi/projects/multi-camera-tracking');
    await page.getByRole('link', { name: 'Bằng chứng dự án', exact: true }).click();
    await expect(page.locator('#evidence').getByRole('heading')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Sơ đồ kiến trúc trong README của dự án' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  } finally {
    await context.close();
  }
});
