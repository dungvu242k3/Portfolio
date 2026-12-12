import { expect, test } from '@playwright/test';

const locales = [
  { lang: 'vi', home: '/vi', experience: 'Kinh nghiệm', skills: 'Kỹ năng', about: 'Giới thiệu', contact: 'Liên hệ', cv: 'Tải CV tiếng Anh', since: '10/2026', us: 'Hiện tại', crm: 'CRM chăm sóc khách hàng', skillTitle: 'Thị giác máy tính', tracking: 'Theo dõi đa camera' },
  { lang: 'en', home: '/', experience: 'Experience', skills: 'Skills', about: 'About', contact: 'Contact', cv: 'Download CV', since: 'Oct 2026', us: 'Present', crm: 'Customer support CRM', skillTitle: 'Computer Vision', tracking: 'Multi-camera tracking' },
] as const;

for (const labels of locales) {
  test(`${labels.lang}: experience shows the CV dates and connects Edmicro to its projects`, async ({ page }) => {
    await page.goto(labels.home);
    await page.getByRole('navigation').getByRole('link', { name: labels.experience, exact: true }).click();
    await expect(page.getByRole('heading', { name: labels.experience, exact: true })).toBeInViewport();
    const jobs = page.locator('#experience article');
    await expect(jobs.getByRole('heading')).toHaveText(['Edmicro Education Company', 'Vinsmartfuture', 'Vccorp Corporation']);
    await expect(jobs.locator('time')).toHaveText(labels.lang === 'vi'
      ? ['10/2026', '04/2026', '10/2026', '07/2024', '09/2025']
      : ['Oct 2026', 'Apr 2026', 'Oct 2026', 'Jul 2024', 'Sep 2025']);
    await expect(jobs.first()).toContainText(labels.since);
    await expect(jobs.first()).toContainText(labels.us);
    await expect(jobs.first().locator('li')).toHaveCount(3);
    await expect(jobs.last()).toContainText('TTS Machine Learning');
    await jobs.first().getByRole('link', { name: labels.crm }).click();
    const prefix = labels.lang === 'vi' ? '/vi' : '';
    await expect(page).toHaveURL(`${prefix}/projects/customer-support-crm#contribution`);
  });

  test(`${labels.lang}: skills show examples with valid local project and work links`, async ({ page }) => {
    await page.goto(labels.home);
    await page.locator('#experience').getByRole('link', { name: labels.skills, exact: true }).click();
    await expect(page.getByRole('heading', { name: labels.skills, exact: true })).toBeInViewport();
    await expect(page.locator('#skills h3')).toHaveCount(6);
    const vision = page.locator('.skill-group').filter({ has: page.getByRole('heading', { name: labels.skillTitle, exact: true }) });
    await expect(vision.getByRole('link', { name: labels.tracking })).toBeVisible();
    await expect(vision.locator('.skill-evidence')).toContainText('YOLOv8 · TensorRT · Triton · DeepStream');
    await vision.getByRole('link', { name: 'Vccorp Corporation' }).click();
    await expect(page).toHaveURL(/#vccorp$/);
    await expect(page.getByRole('heading', { name: 'Vccorp Corporation' })).toBeInViewport();
    await page.locator('#experience').getByRole('link', { name: labels.skills, exact: true }).click();
    await vision.getByRole('link', { name: labels.tracking }).click();
    const prefix = labels.lang === 'vi' ? '/vi' : '';
    await expect(page).toHaveURL(`${prefix}/projects/multi-camera-tracking#contribution`);
    await expect(page.getByRole('heading', { name: labels.tracking, level: 1 })).toBeVisible();
  });
}

test('320px keyboard can reach contact and show the CV link', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', '320px phone only');
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/vi#skills');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const contact = page.getByRole('navigation').getByRole('link', { name: 'Liên hệ' });
  await contact.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact')).toBeFocused();
  await expect(page.locator('#contact').getByRole('link', { name: 'Tải CV tiếng Anh' })).toBeInViewport();
  await expect(page.locator('#contact').getByRole('link', { name: 'dungvu24042k3@gmail.com' }))
    .toHaveAttribute('href', 'mailto:dungvu24042k3@gmail.com');
});
