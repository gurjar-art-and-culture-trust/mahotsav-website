import { expect, test, type Page } from '@playwright/test';

/* On phones the header stays out of sight on the first screen and slides in once the page scrolls. */
const reveal = (page: Page) => page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
const headerEdge = (page: Page) => page.locator('.site-header').evaluate((el) => Math.round(el.getBoundingClientRect().bottom));

test('phones hide the header on the first screen and show it once the page scrolls', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the header only hides on phones');
  await page.goto('/');
  await expect.poll(() => headerEdge(page)).toBeLessThanOrEqual(0);
  await reveal(page);
  await expect.poll(() => headerEdge(page)).toBeGreaterThan(0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => headerEdge(page)).toBeLessThanOrEqual(0);
});

test('every page but home shows the header from the start on phones', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the header only hides on phones');
  for (const path of ['/feedback', '/register', '/help-desk', '/donate', '/join', '/news']) {
    await page.goto(path);
    await expect.poll(() => headerEdge(page)).toBeGreaterThan(0);
  }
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
