import { expect, test, type Page } from '@playwright/test';
import { site } from '../../app/content/site';

const sceneModule = /hero-scene\.client-[\w-]+\.js/;
const stage = (page: Page) => page.locator('.workstation');

function expectPoster(page: Page) {
  return expect(stage(page).getByRole('img')).toHaveAttribute('src', site.scene!.poster.path);
}

test.use({
  reducedMotion: 'no-preference',
  launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
});

test('phone keeps the CV visible and requests Three.js only after View 3D', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'Phone loading policy');
  const requests: string[] = [];
  page.on('request', (request) => { if (sceneModule.test(request.url())) requests.push(request.url()); });
  await page.goto('/vi', { waitUntil: 'networkidle' });
  await expectPoster(page);
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'poster');
  await expect(page.locator('.hero-actions').getByRole('link', { name: 'Tải CV tiếng Anh', exact: true })).toBeInViewport();
  const show = page.getByRole('button', { name: 'Xem 3D', exact: true });
  await expect(show).toBeEnabled();
  expect(requests).toHaveLength(0);
  await show.click();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'ready', { timeout: 15_000 });
  expect(requests).toHaveLength(1);
});

test('desktop pauses the motion and respects that choice after scrolling', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Desktop automatic loading');
  await page.goto('/');
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'ready', { timeout: 15_000 });
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'paused');
  await stage(page).scrollIntoViewIfNeeded();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'ready');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'paused');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await stage(page).scrollIntoViewIfNeeded();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'paused');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'ready');
});

test('reduced motion stays on the poster with no WebGL request', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const requests: string[] = [];
  page.on('request', (request) => { if (sceneModule.test(request.url())) requests.push(request.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expectPoster(page);
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'poster');
  await expect(stage(page).locator('canvas')).toHaveCount(0);
  await expect(stage(page).getByRole('button')).toHaveCount(0);
  expect(requests).toHaveLength(0);
});

test('WebGL unavailability leaves the poster, CV and language links usable', async ({ page }, info) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return /webgl/.test(type) ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  await page.goto('/vi');
  if (info.project.name === 'phone') await page.getByRole('button', { name: 'Xem 3D', exact: true }).click();
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'unavailable', { timeout: 15_000 });
  await expectPoster(page);
  await expect(page.locator('.hero-actions').getByRole('link', { name: 'Tải CV tiếng Anh' }))
    .toHaveAttribute('href', '/resume/vu-viet-dung-cv.pdf');
  await page.getByRole('link', { name: /English/ }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a lost WebGL context swaps back to the poster', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Renderer context test');
  await page.goto('/');
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'ready', { timeout: 15_000 });
  await stage(page).locator('canvas').evaluate((element) => {
    const context = (element as HTMLCanvasElement).getContext('webgl2');
    const extension = context?.getExtension('WEBGL_lose_context');
    if (extension) extension.loseContext();
    else element.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  });
  await expect(stage(page)).toHaveAttribute('data-scene-state', 'unavailable');
  await expectPoster(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
