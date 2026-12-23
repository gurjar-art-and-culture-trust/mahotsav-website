import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/* The Vercel function is not served in tests, so /api/enquiry is stubbed; its logic has unit tests. */
const open = async (page: Page) => {
  await page.goto('/');
  await page.locator('#register').getByRole('link', { name: 'Event Enquiry' }).click();
  const dialog = page.getByRole('dialog', { name: 'Event Enquiry' });
  await expect(dialog).toBeVisible();
  return dialog;
};

const fill = async (page: Page) => {
  await page.getByLabel('Full name').fill('Asha');
  await page.getByLabel('Phone').fill('98765 43210');
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('City / State').fill('Faridabad');
  await page.getByLabel('I would like to join as').selectOption('Volunteer');
};

test.describe('enquiry pop-up', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opens from "Join the Mahotsav" and closes with Escape and the close button', async ({ page, isMobile }) => {
    await page.goto('/');
    if (isMobile) {
      /* Phones show the header only once the page scrolls. */
      await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
      await page.getByRole('button', { name: 'Menu' }).click();
    }
    await page.locator('#primary-nav').getByRole('link', { name: 'Join the Mahotsav' }).click();
    const dialog = page.getByRole('dialog', { name: 'Event Enquiry' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.locator('#register').getByRole('link', { name: 'Event Enquiry' }).click();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  });

  test('is not in the header menu as its own link', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#primary-nav a[href="#enquiry"]')).toHaveCount(0);
  });

  test('shows field errors and does not send an incomplete form', async ({ page }) => {
    let posted = false;
    await page.route('**/api/enquiry', (route) => {
      posted = true;
      return route.fulfill({ json: { ok: true } });
    });
    const dialog = await open(page);
    await dialog.getByRole('button', { name: 'Send Enquiry' }).click();
    await expect(dialog.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.getByLabel('Phone')).toHaveAttribute('aria-invalid', 'true');
    /* Only the name and phone are required. */
    await expect(dialog.getByLabel('Email')).not.toHaveAttribute('aria-invalid');
    await expect(dialog.getByLabel('I would like to join as')).not.toHaveAttribute('aria-invalid');
    await expect(page.getByLabel('Full name')).toBeFocused();
    expect(posted).toBe(false);
  });

  test('sends a complete form and thanks the visitor', async ({ page }) => {
    let body: Record<string, string> = {};
    await page.route('**/api/enquiry', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    const dialog = await open(page);
    await fill(page);
    await dialog.getByRole('button', { name: 'Send Enquiry' }).click();
    await expect(dialog.getByRole('status')).toContainText('Thank you');
    expect(body).toMatchObject({ name: 'Asha', phone: '98765 43210', city: 'Faridabad', role: 'Volunteer' });
    await expect(page.getByLabel('Full name')).toHaveValue('');
  });

  test('says so when sending fails', async ({ page }) => {
    await page.route('**/api/enquiry', (route) => route.fulfill({ status: 502, json: { ok: false } }));
    const dialog = await open(page);
    await fill(page);
    await dialog.getByRole('button', { name: 'Send Enquiry' }).click();
    await expect(dialog.getByRole('status')).toContainText('could not be sent');
  });

  test('has no accessibility violations when open', async ({ page }) => {
    await open(page);
    const results = await new AxeBuilder({ page }).include('#enquiry').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});
