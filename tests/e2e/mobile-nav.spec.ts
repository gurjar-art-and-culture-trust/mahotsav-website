import { expect, test, type Page } from '@playwright/test';

/* The header shows from the start on every page, home included (the home hero no longer sits under it). It
   slides away while the page scrolls down and comes back when it scrolls up (main.ts, .header-hidden). */
const scrollToY = (page: Page, top: number) => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);
const headerEdge = (page: Page) => page.locator('.site-header').evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
/* Down the page, then a little way back up, which brings the header back. */
const reveal = async (page: Page) => {
  await scrollToY(page, 400);
  await expect(page.locator('html')).toHaveClass(/header-hidden/);
  await scrollToY(page, 300);
  await expect(page.locator('html')).not.toHaveClass(/header-hidden/);
};

test('phones show the header from the start on every page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone header');
  for (const path of ['/', '/feedback', '/register', '/help-desk', '/donate', '/join', '/news']) {
    await page.goto(path);
    await expect.poll(() => headerEdge(page)).toBeGreaterThan(0);
  }
});

test('the header hides on the way down and comes back on the way up', async ({ page }) => {
  await page.goto('/');
  await scrollToY(page, 1200);
  await expect.poll(() => headerEdge(page)).toBeLessThanOrEqual(0);
  await scrollToY(page, 1000);
  await expect.poll(() => headerEdge(page)).toBeGreaterThan(0);
  await scrollToY(page, 0);
  await expect(page.locator('html')).not.toHaveClass(/header-hidden/);
});

test('mobile menu opens, closes on Escape and returns focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu button only shows on small screens');
  await page.goto('/');
  await reveal(page);
  const button = page.getByRole('button', { name: 'Menu' });
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Gallery' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
});

test('menu link closes the menu and jumps to the section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu button only shows on small screens');
  await page.goto('/');
  await reveal(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Location' }).click();
  await expect(page).toHaveURL(/#location$/);
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});
