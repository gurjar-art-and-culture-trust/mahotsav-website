import { expect, test, type Page } from '@playwright/test';

/* The header shows from the start on every page, home included (the home hero no longer sits under it). */
const reveal = (page: Page) => page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
const headerEdge = (page: Page) => page.locator('.site-header').evaluate((el) => Math.round(el.getBoundingClientRect().bottom));

test('phones show the header from the start on every page', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone header');
  for (const path of ['/', '/feedback', '/register', '/help-desk', '/donate', '/join', '/news']) {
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
