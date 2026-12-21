import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/* Reduced motion skips the loader and scroll animations, so axe sees the final page. */
test.use({ colorScheme: 'light', reducedMotion: 'reduce' });

for (const path of ['/', '/404/']) {
  test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    const summary = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
    }));
    expect(summary).toEqual([]);
  });
}

test('every programme day passes axe when selected', async ({ page }) => {
  await page.goto('/');
  for (const i of [1, 2]) {
    await page.getByRole('tab').nth(i).click();
    const results = await new AxeBuilder({ page }).include('#schedule').withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  }
});

test('keyboard users can skip to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});
