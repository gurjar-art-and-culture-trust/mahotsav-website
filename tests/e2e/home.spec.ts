import { expect, test } from '@playwright/test';

const SECTIONS = ['home', 'schedule', 'stages', 'speakers', 'organisers', 'supporters', 'gallery', 'register', 'location', 'donate'];

test.describe('home page', () => {
  /* The static test server has no API: the live counter's request would 404 and log an error. */
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: null } }));
  });

  test('shows the live registration count once the sheet answers', async ({ page }) => {
    await page.unroute('**/api/registrations');
    await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: 12847 } }));
    await page.goto('/');
    const counter = page.locator('#home [data-reg-count]');
    await expect(counter).toBeVisible();
    await expect(counter.locator('[data-odo-text]')).toHaveText('12,847');
  });

  test('the foot of the page shows the visit count, not the registration count', async ({ page }) => {
    await page.unroute('**/api/registrations');
    await page.route('**/api/registrations', (route) => route.fulfill({ json: { count: 210 } }));
    await page.route('**/api/visits', (route) => route.fulfill({ json: { count: 5321 } }));
    await page.goto('/');
    const counter = page.locator('.footer__count [data-reg-count="visits"]');
    await expect(counter.locator('[data-odo-text]')).toHaveText('5,321');
    await expect(counter).toContainText('total visits');
    await expect(page.locator('#home [data-reg-count] [data-odo-text]')).toHaveText('210');
  });

  test('the hero deck has a card for each of the seven stages, and a side card comes to the front when tapped', async ({ page }) => {
    /* Reduced motion holds the deck still. Otherwise it moves on by itself: the test browser cannot play the
       mp4 reels, and a reel that fails gives way to the next. */
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const fan = page.locator('.reels-hero__fan');
    await expect(fan.locator('[data-reel]')).toHaveCount(7);
    const to = await fan.locator('[data-reel][data-slot="1"] [data-go]').getAttribute('data-go');
    const next = fan.locator(`[data-go="${to}"]`);
    /* On a phone the front card covers the middle of a side card: tap the part that shows. */
    const box = (await next.boundingBox())!;
    await next.click({ position: { x: box.width * 0.75, y: box.height / 2 } });
    await expect(fan.locator('[data-reel][data-slot="0"] [data-go]')).toHaveAttribute('data-go', to!);
    await expect(page).toHaveURL(/\/$/);
  });

  test('loads without console errors and shows every section in order', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page).toHaveTitle(/Gurjar Mahotsav 2026/);
    await expect(page.locator('h1')).toHaveCount(1);
    const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(SECTIONS);
    expect(errors).toEqual([]);
  });

  test('has no removed sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#thali, #founder, #about')).toHaveCount(0);
  });

  test('loads every image', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')));
    await page.waitForLoadState('networkidle');
    const broken = await page
      .locator('img')
      .evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      );
    expect(broken).toEqual([]);
  });

  test('never scrolls sideways', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('counts down to 25 December 2026, 10:00 IST', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-24T10:00:00+05:30'));
    await page.goto('/');
    await expect(page.locator('[data-unit="days"]')).toHaveText('01');
    await expect(page.locator('[data-unit="hours"]')).toHaveText('00');
  });

  test('shows the live state during the festival', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-26T12:00:00+05:30'));
    await page.goto('/');
    await expect(page.locator('[data-status]')).toContainText('Live');
    await expect(page.locator('.countdown__units')).toBeHidden();
  });

  test('marks Hindi text with lang="hi"', async ({ page }) => {
    await page.goto('/');
    const unmarked = await page.evaluate(() => {
      const hi = /[\u0900-\u097F]/;
      const bad: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = n.textContent ?? '';
        if (!hi.test(text)) continue;
        const el = n.parentElement;
        if (el && !el.closest('[lang="hi"], [aria-hidden="true"]')) bad.push(text.trim().slice(0, 40));
      }
      return bad;
    });
    expect(unmarked).toEqual([]);
  });

  test('join section matches the reference site', async ({ page }) => {
    await page.goto('/');
    const join = page.locator('#register');
    await expect(join.getByRole('heading', { level: 2 })).toHaveText('Bring Your Family. Celebrate Your Roots.');
    /* Two buttons on every screen, as in the hero; the Donate band further down asks for support. */
    await expect(join.getByRole('link')).toHaveText(['Join us as a Volunteer', 'Event Enquiry']);
    await expect(join.getByRole('link', { name: 'Join us as a Volunteer' })).toHaveAttribute('href', '/join?role=Volunteer');
    await expect(join.getByRole('link', { name: 'Event Enquiry' })).toHaveAttribute('href', '/join');
    await expect(join.locator('a[href="/donate"]')).toHaveCount(0);
    /* Nothing in the section is wider than the screen. */
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('donate band sits above the footer and opens the bank details', async ({ page }) => {
    await page.goto('/');
    const band = page.locator('#donate');
    /* The last section before the footer, after Location. */
    await expect(page.locator('main > section').last()).toHaveId('donate');
    await expect(band.getByRole('heading', { level: 2 })).toHaveText('Keep our traditions alive');
    await expect(band.getByRole('img', { name: /UPI QR code/ })).toBeVisible();
    await expect(band.locator('code')).toHaveText('gact2.05@cmsidfc');
    await expect(band.getByRole('link', { name: /Donate via Razorpay/ })).toHaveAttribute('href', /razorpay\.com/);
    const toggle = band.getByRole('button', { name: 'Bank details' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(band.getByText('10147039561')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(band.getByText('10147039561')).toBeVisible();
    await expect(band.getByText('IDFB0020102')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('programme tabs', () => {
  test('switch with click and with arrow, Home and End keys', async ({ page }) => {
    await page.goto('/');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    await expect(page.locator('#panel-d1')).toBeVisible();
    await expect(page.locator('#panel-d2')).toBeHidden();

    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-d2')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(page.locator('#panel-d3')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(0)).toBeFocused();
    await page.keyboard.press('End');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('footer signposts link to the four Visitors pages', async ({ page }) => {
    await page.goto('/');
    const signs = page.getByRole('navigation', { name: 'At the Mahotsav' });
    const links = signs.getByRole('link');
    await expect(links).toHaveCount(4);
    await expect(links.nth(0)).toHaveAttribute('href', '/join');
    await expect(links.nth(1)).toHaveAttribute('href', '/help-desk');
    await expect(links.nth(2)).toHaveAttribute('href', '/feedback');
    await expect(links.nth(3)).toHaveAttribute('href', '/donate');
    await expect(links.nth(0)).toContainText('पूछताछ');
    await expect(links.nth(3)).toContainText('Donate');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('shows all content, including every programme day', async ({ page }) => {
    await page.goto('/');
    for (const id of ['d1', 'd2', 'd3']) await expect(page.locator(`#panel-${id}`)).toBeVisible();
  });
});
