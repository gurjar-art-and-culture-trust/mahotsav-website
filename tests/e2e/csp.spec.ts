import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/* The live site sends the Content-Security-Policy in vercel.json, which runs scripts from this site and the
   inline scripts whose hash it lists, nothing else. The static server used for these tests sends no CSP, so
   an inline script that the live site would block still runs here: check every inline script's hash. */
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { headers: { key: string; value: string }[] }[];
};
const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
const allowed = new Set([...csp.matchAll(/'sha256-([^']+)'/g)].map((m) => m[1]));

const PAGES = ['/', '/donate/', '/register/', '/join/', '/help-desk/', '/feedback/', '/news/', '/speakers/', '/organisers/', '/404/'];

for (const path of PAGES) {
  test(`${path} has no inline script the live CSP would block`, async ({ page }) => {
    await page.goto(path);
    const inline = await page
      .locator('script:not([src]):not([type="application/ld+json"])')
      .evaluateAll((els) => els.map((e) => e.textContent ?? ''));
    const blocked = inline
      .filter((code) => !allowed.has(createHash('sha256').update(code).digest('base64')))
      .map((code) => code.slice(0, 60));
    expect(blocked).toEqual([]);
  });
}

test('Tag Manager is allowed by the live CSP and stays off away from the live domain', async ({ page }) => {
  expect(csp).toMatch(/script-src [^;]*https:\/\/www\.googletagmanager\.com/);
  expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.google-analytics\.com/);
  await page.goto('/');
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveCount(1);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
});
