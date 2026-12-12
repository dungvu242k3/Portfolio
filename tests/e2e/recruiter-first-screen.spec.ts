import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const versions = [
  { lang: 'vi', home: '/vi', name: 'Vũ Việt Dũng', role: 'Kỹ sư AI & Lập trình viên Full Stack',
    cv: 'Tải CV tiếng Anh', work: 'Xem dự án', projects: 'Dự án nổi bật', skip: 'Bỏ qua đến nội dung' },
  { lang: 'en', home: '/', name: 'Vu Viet Dung', role: 'AI Engineer & Full Stack Developer',
    cv: 'Download CV', work: 'View projects', projects: 'Selected projects', skip: 'Skip to content' },
] as const;

for (const version of versions) {
  test(`${version.lang}: first screen and one-click CV download`, async ({ page }) => {
    await page.goto(version.home);
    await expect(page.locator('html')).toHaveAttribute('lang', version.lang);
    await expect(page.getByRole('heading', { level: 1, name: version.name })).toBeInViewport();
    await expect(page.getByText(version.role, { exact: true })).toBeInViewport();
    await expect(page.locator('.hero-summary')).toContainText('CRM');
    const cv = page.locator('.hero-actions').getByRole('link', { name: version.cv, exact: true });
    await expect(cv).toBeInViewport();

    const download = page.waitForEvent('download');
    await cv.click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('vu-viet-dung-cv.pdf');
    expect(await readFile(await file.path())).toEqual(await readFile('public/resume/vu-viet-dung-cv.pdf'));
  });

  test(`${version.lang}: keyboard skips the menu and project action reaches visible content`, async ({ page }) => {
    await page.goto(version.home);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: version.skip })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();

    await page.getByRole('link', { name: version.work, exact: true }).click();
    await expect(page).toHaveURL(/#projects$/);
    const heading = page.getByRole('heading', { name: version.projects });
    await expect(heading).toBeInViewport();
    const menu = await page.locator('.site-menu').boundingBox();
    const target = await heading.boundingBox();
    expect(target!.y).toBeGreaterThanOrEqual(menu!.y + menu!.height);
  });
}

test('switching language keeps the project and anchored home sections', async ({ page }) => {
  await page.goto('/vi/projects/customer-support-crm');
  await page.getByRole('link', { name: 'English (EN)', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/customer-support-crm$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Customer support CRM' })).toBeVisible();
  await page.getByRole('link', { name: 'Tiếng Việt (VI)', exact: true }).click();
  await expect(page).toHaveURL(/\/vi\/projects\/customer-support-crm$/);
  await expect(page.getByRole('heading', { level: 1, name: 'CRM chăm sóc khách hàng' })).toBeVisible();
  await page.goto('/vi#experience');
  await page.getByRole('link', { name: 'English (EN)', exact: true }).click();
  await expect(page).toHaveURL(/\/#experience$/);
});

test('narrow phone keeps language and CV reachable while scrolling', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', '320px phone only');
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/vi');
  await expect(page.locator('.site-menu').getByRole('link', { name: 'English (EN)', exact: true })).toBeInViewport();
  await expect(page.locator('.site-menu').getByRole('link', { name: 'Tải CV tiếng Anh' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('link', { name: 'Xem dự án', exact: true }).click();
  await expect(page.locator('.site-menu').getByRole('link', { name: 'Tải CV tiếng Anh' })).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Dự án nổi bật' })).toBeInViewport();
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('both languages, project navigation, contact and PDF work as native links', async ({ page }) => {
    await page.goto('/vi');
    await expect(page.getByRole('heading', { level: 1, name: 'Vũ Việt Dũng' })).toBeVisible();
    await page.getByRole('link', { name: 'Xem dự án', exact: true }).click();
    await expect(page).toHaveURL(/#projects$/);
    await page.locator('#projects').getByRole('link', { name: 'CRM chăm sóc khách hàng', exact: true }).click();
    await expect(page).toHaveURL(/\/vi\/projects\/customer-support-crm$/);
    await page.getByRole('link', { name: 'English (EN)', exact: true }).click();
    await expect(page).toHaveURL(/\/projects\/customer-support-crm$/);
    await page.getByRole('navigation').getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(page.getByRole('link', { name: 'dungvu24042k3@gmail.com' }))
      .toHaveAttribute('href', 'mailto:dungvu24042k3@gmail.com');
    const response = await page.request.get('/resume/vu-viet-dung-cv.pdf');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toBe('application/pdf');
  });
});
