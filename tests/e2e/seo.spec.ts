import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const HOST = 'https://www.gurjarmahotsav.com';

for (const [path, address, image] of [
  ['/', '/', '/og/home.jpg'],
  ['/register/', '/register', '/og/register.jpg'],
] as const) {
  test(`${path} has its own share image on the live address`, async ({ page }) => {
    await page.goto(path);
    const meta = (p: string) => page.locator(`meta[property="${p}"]`);
    await expect(meta('og:image')).toHaveAttribute('content', HOST + image);
    await expect(meta('og:url')).toHaveAttribute('content', HOST + address);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', HOST + address);
    await expect(meta('og:image:alt')).toHaveAttribute('content', /Surajkund/);
    expect(existsSync(`dist/client${image}`)).toBe(true);
  });
}

test('the sitemap lists the pages at the live address, and robots.txt points to it', () => {
  const read = (name: string) => readFileSync(`dist/client/${name}`, 'utf8');
  const urls = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
  expect(urls).toEqual(expect.arrayContaining([`${HOST}/`, `${HOST}/register`, `${HOST}/join`]));
  expect(urls.every((u) => u.startsWith(`${HOST}/`))).toBe(true);
  // Canonical addresses only: no trailing slash past the home page, and never the 404 page.
  expect(urls.filter((u) => u !== `${HOST}/` && (u.endsWith('/') || u.includes('404')))).toEqual([]);
  expect(read('sitemap-index.xml')).toContain(`${HOST}/sitemap-0.xml`);
  expect(read('robots.txt')).toContain(`Sitemap: ${HOST}/sitemap-index.xml`);
});

const graph = async (page: import('@playwright/test').Page) => {
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  return (JSON.parse(json!) as { '@graph': { '@type': string; [key: string]: unknown }[] })['@graph'];
};

test('the home page describes the festival to search engines', async ({ page }) => {
  await page.goto('/');
  const nodes = await graph(page);
  expect(nodes.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'WebPage', 'Event']);
  const event = nodes.find((n) => n['@type'] === 'Event')!;
  expect(event).toMatchObject({ startDate: '2026-12-25T10:00:00+05:30', endDate: '2026-12-27T19:00:00+05:30' });
  expect((event['performer'] as unknown[]).length).toBeGreaterThan(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index, follow/);
});

test('other pages carry a breadcrumb trail back to the home page', async ({ page }) => {
  await page.goto('/speakers/');
  const crumbs = (await graph(page)).find((n) => n['@type'] === 'BreadcrumbList')!;
  expect(crumbs['itemListElement']).toEqual([
    expect.objectContaining({ position: 1, item: `${HOST}/` }),
    expect.objectContaining({ position: 2, name: 'Speakers & Artists', item: `${HOST}/speakers` }),
  ]);
});

test('the 404 page stays out of search results', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});
