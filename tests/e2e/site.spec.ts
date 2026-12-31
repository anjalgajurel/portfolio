import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const routes = ['/', '/work', '/work/huddle', '/work/staywell', '/work/doody-duty', '/work/gooddog', '/about', '/play', '/colophon', '/contact', '/cv'];
const slug = (r: string) => (r === '/' ? 'home' : r.slice(1).replaceAll('/', '-'));

const collectErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
};

// Scroll through so reveals and lazy images have run before measuring.
const settle = async (page: Page) => {
  await page.waitForLoadState('networkidle');
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1500);
};

for (const route of routes) {
  test(`${route}: no errors, one h1, no overflow, no axe violations`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    await settle(page);
    await expect(page.locator('h1')).toHaveCount(1);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src));
    expect(broken).toEqual([]);
    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect.soft(serious).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${route}: screenshots and 320px reflow`, async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto(route);
      await page.waitForTimeout(2200);
      await page.screenshot({ path: `test-results/shots/${slug(route)}-${width}-fold.png` });
      await settle(page);
      await page.screenshot({ path: `test-results/shots/${slug(route)}-${width}-full.png`, fullPage: true });
    }
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => {
      window.scrollTo(500, 0);
      return window.scrollX;
    });
    expect(overflow).toBe(0);
  });
}

test('reduced motion ships no canvas', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3125/');
  await page.waitForTimeout(3500);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
});

test('content is readable with JavaScript disabled', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const route of ['/', '/work', '/work/huddle']) {
    await page.goto(`http://localhost:3125${route}`);
    await expect(page.locator('h1')).toBeVisible();
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('main :is(h1,h2,p)')].filter((e) => getComputedStyle(e).opacity === '0').length,
    );
    expect(hidden).toBe(0);
  }
});

test('internal navigation works and back returns', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.locator('header a[href="/work"]').first().click();
  await expect(page).toHaveURL(/\/work$/);
  await page.locator('main a[href="/work/huddle"]').first().click();
  await expect(page).toHaveURL(/\/work\/huddle$/);
  await expect(page.locator('h1')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/work$/);
  expect(errors).toEqual([]);
});

test('work filters sync to the URL and keyboard opens a project', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /^code$/i }).click();
  await expect(page).toHaveURL(/discipline=code/);
  await page.locator('a[data-work-item]:visible').last().focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/work\/[a-z-]+$/);
});

test('404 and preview image', async ({ page, request }) => {
  const res = await page.goto('/nothing-here');
  expect(res?.status()).toBe(404);
  await expect(page.getByText(/ERR_404/)).toBeVisible();
  const og = await request.get('/api/og?title=Huddle&discipline=code');
  expect(og.headers()['content-type']).toContain('image/png');
});

test('mobile script weight before interaction', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const sizes: [string, number][] = [];
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script') return;
    const body = await r.body().catch(() => null);
    if (body) sizes.push([r.url().split('/').pop()!, gzipSync(body).length]);
  });
  await page.goto('http://localhost:3125/', { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  const total = sizes.reduce((n, [, s]) => n + s, 0);
  console.log(`mobile home JS: ${(total / 1024).toFixed(1)} KB gzip in ${sizes.length} files`);
  expect(total).toBeLessThan(180 * 1024);
});
