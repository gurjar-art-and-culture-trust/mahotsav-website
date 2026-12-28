import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/* The enquiry form lives on /join; "Event Enquiry" (Join section) goes there. The header's main button,
   "Join us as a Volunteer", opens it with the Volunteer chip picked. The Vercel function is not served in tests, so /api/enquiry is stubbed; its logic has unit tests. */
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

  test('"Join us as a Volunteer" in the header opens the form with Volunteer picked', async ({ page, isMobile }) => {
    await page.goto('/');
    /* Phones: the link is in the menu. */
    if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#primary-nav').getByRole('link', { name: 'Join us as a Volunteer' }).click();
    await expect(page).toHaveURL(/\/join\/?\?role=Volunteer$/);
    await expect(form(page).locator('input[name="role"][value="Volunteer"]')).toBeChecked();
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
  test(`registration reads as one short form, then says so, on ${path}`, async ({ page }) => {
    const sent: Record<string, string>[] = [];
    await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: null } }));
    await page.route('**/api/enquiry', (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true, ref: 'GM26-0001' } });
    });
    await page.goto(path);
    const box = page.locator('[data-register]');
    await expect(box.locator('form')).toHaveCount(1);
    await box.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(box.getByLabel('Phone')).toHaveAttribute('aria-invalid', 'true');
    await box.getByLabel('Name').fill('Asha');
    await box.getByLabel('Gotra').fill('Bhati');
    await box.getByLabel('Phone').fill('98765 43210');
    await box.getByLabel('City').fill('Faridabad');
    await expect(box.getByLabel('Field')).toHaveCount(0);
    await box.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(box.locator('[data-reg-done-h]')).toHaveText('You are registered');
    await expect(box.locator('.reg-done__logo')).toBeVisible();
    await expect(box.locator('canvas, [data-reg-done] .btn')).toHaveCount(0);
    await expect(box.locator('#reg-1')).toBeHidden();
    await expect.poll(() => sent.length).toBe(1);
    expect(sent.map((s) => [s['form'], s['phone'], s['name'], s['gotra'], s['city']])).toEqual([
      ['register-1', '98765 43210', 'Asha', 'Bhati', 'Faridabad'],
    ]);
  });
}

test.describe('registering is instant, and never lost', () => {
  const outbox = (page: Page) => page.evaluate(() => localStorage.getItem('gm26-outbox'));
  const register = async (page: Page) => {
    const box = page.locator('[data-register]');
    await box.getByLabel('Name').fill('Asha');
    await box.getByLabel('Phone').fill('98765 43210');
    await box.locator('#reg-1 button[type="submit"]').click();
    return box;
  };
  test.beforeEach(({ page }) => page.route('**/api/registrations', (route) => route.fulfill({ json: { count: null } })));

  test('says so before the server answers, and forgets the details once it has', async ({ page }) => {
    let answer = () => {};
    const held = new Promise<void>((resolve) => (answer = resolve));
    await page.route('**/api/enquiry', async (route) => {
      await held;
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/register/');
    const box = await register(page);
    await expect(box.locator('[data-reg-done-h]')).toBeVisible();
    expect(await outbox(page)).toContain('98765 43210');
    answer();
    await expect.poll(() => outbox(page)).toBeNull();
    await expect(box.locator('[data-reg-done-h]')).toBeVisible();
  });

  test('tries three times, then brings the form back filled in; a second press registers them', async ({ page }) => {
    let tries = 0;
    let works = false;
    await page.clock.install();
    await page.route('**/api/enquiry', (route) => {
      tries++;
      return works ? route.fulfill({ json: { ok: true } }) : route.fulfill({ status: 502, json: { ok: false } });
    });
    await page.goto('/register/');
    const box = await register(page);
    for (const n of [1, 2, 3]) {
      await expect.poll(() => tries).toBe(n);
      if (n < 3) {
        await page.waitForTimeout(100);
        await page.clock.runFor(6_000);
      }
    }
    await expect(box.locator('#reg-1 [data-enquiry-status]')).toContainText('Please try again');
    await expect(box.getByLabel('Phone')).toHaveValue('98765 43210');
    works = true;
    await box.locator('#reg-1 button[type="submit"]').click();
    await expect(box.locator('[data-reg-done-h]')).toBeVisible();
    await expect.poll(() => outbox(page)).toBeNull();
    await box.locator('[data-reg-again]').click();
    await expect(box.locator('#reg-1 [data-enquiry-status]')).toHaveText('');
    await expect(box.getByLabel('Phone')).toHaveValue('');
  });

  test('sends it on the next visit when the page was closed first', async ({ page }) => {
    let works = false;
    const sent: Record<string, string>[] = [];
    await page.route('**/api/enquiry', (route) => {
      if (!works) return route.abort();
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true } });
    });
    await page.goto('/register/');
    await register(page);
    await expect.poll(() => outbox(page)).toContain('98765 43210');
    works = true;
    await page.goto('/');
    await expect.poll(() => outbox(page)).toBeNull();
    expect(sent.map((s) => [s['form'], s['phone'], s['name']])).toEqual([['register-1', '98765 43210', 'Asha']]);
  });
});
