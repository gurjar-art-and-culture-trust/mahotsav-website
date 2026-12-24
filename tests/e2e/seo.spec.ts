import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const HOST = 'https://www.gurjarmahotsav.com';

for (const [path, image] of [
  ['/', '/og/home.jpg'],
  ['/register/', '/og/register.jpg'],
] as const) {
  test(`${path} has its own share image on the live address`, async ({ page }) => {
    await page.goto(path);
    const meta = (p: string) => page.locator(`meta[property="${p}"]`);
    await expect(meta('og:image')).toHaveAttribute('content', HOST + image);
    await expect(meta('og:url')).toHaveAttribute('content', HOST + path);
    await expect(meta('og:image:alt')).toHaveAttribute('content', /Surajkund/);
    expect(existsSync(`dist/client${image}`)).toBe(true);
  });
}

test('the sitemap lists the pages at the live address, and robots.txt points to it', () => {
  const read = (name: string) => readFileSync(`dist/client/${name}`, 'utf8');
  const urls = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
  expect(urls).toEqual(expect.arrayContaining([`${HOST}/`, `${HOST}/register/`, `${HOST}/join/`]));
  expect(urls.every((u) => u.startsWith(`${HOST}/`))).toBe(true);
  expect(read('sitemap-index.xml')).toContain(`${HOST}/sitemap-0.xml`);
  expect(read('robots.txt')).toContain(`Sitemap: ${HOST}/sitemap-index.xml`);
});
