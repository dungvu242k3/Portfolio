import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('project navigation keeps the locale, active project and path back to the gallery', async ({ page }, info) => {
  const prefix = info.project.name === 'phone' ? '/vi' : '';
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(prefix + '/projects/customer-support-crm');
  const tabs = page.getByRole('navigation', { name: prefix ? 'Chuyển dự án' : 'Switch project' });
  await expect(tabs.getByRole('link')).toHaveCount(4);
  for (const slug of ['cf-chat', 'multi-camera-tracking', 'cognitive-atelier']) {
    const path = prefix + '/projects/' + slug;
    const target = tabs.locator(`a[href="${path}"]`);
    const title = await target.innerText();
    await target.click();
    await expect(page).toHaveURL(path);
    await expect(target).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('.detail-intro .project-art')).toBeInViewport();
  }
  await page.getByRole('link', { name: prefix ? 'Về danh sách dự án' : 'Back to projects' }).click();
  await expect(page).toHaveURL((prefix || '/') + '#projects');
  await expect(page.locator('#projects-heading')).toBeInViewport();
  expect(errors).toEqual([]);
});
