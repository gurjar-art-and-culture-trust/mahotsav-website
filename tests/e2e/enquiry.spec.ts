import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/* The enquiry form lives on /join; "Event Enquiry" (Join section) goes there. The header's main button,
   "Register Now", goes to the /register page. The Vercel function is not served in tests, so /api/enquiry is stubbed; its logic has unit tests. */
const form = (page: Page) => page.locator('#join-form');

const fill = async (page: Page) => {
  await page.getByLabel('Full name').fill('Asha');
  await page.getByLabel('Phone').fill('98765 43210');
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('City / State').fill('Faridabad');
  await form(page).locator('label.join-chip', { hasText: 'Volunteer' }).click();
};

test.describe('enquiry form', () => {
  test.use({ reducedMotion: 'reduce' });

  test('"Event Enquiry" opens the form on /join, with no pop-up on the home page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#enquiry')).toHaveCount(0);
    await page.locator('#register').getByRole('link', { name: 'Event Enquiry' }).click();
    await expect(page).toHaveURL(/\/join\/?$/);
    await expect(form(page)).toBeVisible();
  });

  test('"Register Now" in the header opens the registration page', async ({ page, isMobile }) => {
    await page.goto('/');
    /* Phones: the link is in the menu. */
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#primary-nav').getByRole('link', { name: 'Register Now' }).click();
    await expect(page).toHaveURL(/\/register\/?$/);
    await expect(page.locator('[data-register]')).toBeVisible();
  });

  test('shows field errors and does not send an incomplete form', async ({ page }) => {
    let posted = false;
    await page.route('**/api/enquiry', (route) => {
      posted = true;
      return route.fulfill({ json: { ok: true } });
    });
    await page.goto('/join');
    await form(page)
      .getByRole('button', { name: /Send my details/ })
      .click();
    await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Phone')).toHaveAttribute('aria-invalid', 'true');
    /* Only the name and phone are required. */
    await expect(page.getByLabel('Email')).not.toHaveAttribute('aria-invalid');
    await expect(page.getByLabel('Full name')).toBeFocused();
    expect(posted).toBe(false);
  });

  test('sends a complete form and thanks the visitor', async ({ page }) => {
    let body: Record<string, string> = {};
    await page.route('**/api/enquiry', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/join');
    await fill(page);
    await form(page)
      .getByRole('button', { name: /Send my details/ })
      .click();
    await expect(form(page).getByRole('status')).toContainText('Thank you');
    expect(body).toMatchObject({ name: 'Asha', phone: '98765 43210', city: 'Faridabad', role: 'Volunteer' });
    await expect(page.getByLabel('Full name')).toHaveValue('');
  });

  test('says so when sending fails', async ({ page }) => {
    await page.route('**/api/enquiry', (route) => route.fulfill({ status: 502, json: { ok: false } }));
    await page.goto('/join');
    await fill(page);
    await form(page)
      .getByRole('button', { name: /Send my details/ })
      .click();
    await expect(form(page).getByRole('status')).toContainText('could not be sent');
  });

  test('has no accessibility violations', async ({ page }) => {
    await page.goto('/join');
    const results = await new AxeBuilder({ page }).include('#join-form').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});

for (const path of ['/', '/register/']) {
  test(`registration reads as one short form, then the ID card, on ${path}`, async ({ page }) => {
    const sent: Record<string, string>[] = [];
    await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: null } }));
    await page.route('**/api/enquiry', (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true, ref: 'GM26-0001' } });
    });
    await page.goto(path);
    const box = page.locator('[data-register]');
    await expect(box.locator('#reg-2')).toBeHidden();
    await box.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(box.getByLabel('Phone')).toHaveAttribute('aria-invalid', 'true');
    await box.getByLabel('Name').fill('Asha');
    await box.getByLabel('Gotra').fill('Bhati');
    await box.getByLabel('Phone').fill('98765 43210');
    await box.getByLabel('City').fill('Faridabad');
    await expect(box.getByLabel('Field')).toHaveCount(0);
    await box.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(box.locator('[data-reg-ok]')).toContainText('GM26-0001');
    await expect(box.getByRole('checkbox', { name: 'Visitor' })).toBeChecked();
    await box.locator('label.join-chip', { hasText: 'Artist' }).click();
    await box.getByRole('button', { name: 'Make my ID card' }).click();
    await expect(box.locator('[data-reg-done-h]')).toContainText('You are registered');
    await expect(box.locator('[data-reg-card]')).toBeVisible();
    expect(sent.map((s) => [s['form'], s['phone'], s['name'], s['gotra'], s['city'], s['role'], s['ref']])).toEqual([
      ['register-1', '98765 43210', 'Asha', 'Bhati', 'Faridabad', undefined, undefined],
      ['register-2', '98765 43210', 'Asha', 'Bhati', 'Faridabad', 'Visitor, Artist', 'GM26-0001'],
    ]);
  });
}

test('a registration that gets no answer moves on after 15 seconds, and "Sending…" never lingers', async ({ page }) => {
  let answers = false;
  await page.clock.install();
  await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: null } }));
  await page.route('**/api/enquiry', (route) => (answers ? route.fulfill({ json: { ok: true, ref: 'GM26-0001' } }) : undefined));
  await page.goto('/register/');
  const box = page.locator('[data-register]');
  const send = box.locator('#reg-1 button[type="submit"]');
  const status = box.locator('#reg-1 [data-enquiry-status]');
  await box.getByLabel('Phone').fill('98765 43210');
  await send.click();
  await expect(status).toHaveText('Sending…');
  await expect(send).toBeDisabled();
  await page.clock.fastForward(15_000);
  /* The details open with a note that the number is sent again, and Skip sends it. */
  await expect(box.locator('[data-reg-later]')).toBeVisible();
  answers = true;
  await box.locator('[data-reg-skip]').click();
  await expect(box.locator('[data-reg-done-h]')).toContainText('You are registered');
  await box.locator('[data-reg-again]').click();
  await expect(status).toHaveText('');
  await expect(send).toBeEnabled();
});
