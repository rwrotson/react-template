import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './fixtures';

for (const path of ['/', '/notes', '/missing']) {
  test(`has no detectable accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}

test('has no violations with the delete dialog open in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/notes');
  await page
    .getByRole('button', { name: /^Delete note:/ })
    .first()
    .click();
  await expect(page.getByRole('alertdialog')).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

  expect(results.violations).toEqual([]);
});
