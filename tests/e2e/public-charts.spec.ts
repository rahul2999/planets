import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { start, button, option, fits } from './setup';

test.beforeEach(start);
test('find a public chart, review sources and open a local copy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByRole('link', { name: 'Research' }).click();
  const list = page.locator('.research');
  await expect(list).toContainText('25 of 25 charts');
  await option(page, 'Review status', 'New').click();
  await expect(list.locator('summary').filter({ hasText: /excluded from chart calculations/ })).toBeVisible();
  await expect(list.getByRole('article')).toHaveCount(0);
  await option(page, 'Birth grade', 'AA').click();
  await option(page, 'Review status', 'Reviewed').click();
  const first = list.getByRole('article').first();
  const name = await first.getAttribute('aria-label');
  await page.getByLabel('Search public charts').fill(name ?? '');
  await expect(list.getByRole('article')).toHaveCount(1);
  await first.getByText('Life dates and sources').click();
  await expect(first.locator('.evidence a').first()).toHaveAttribute('rel', 'noreferrer');
  await expect(first.locator('.evidence')).toContainText('Death');
  await list.getByText(/Placement filters/).click();
  await option(page, 'Research planet', 'Moon').click();
  await expect(first.getByRole('listitem')).toHaveCount(1);
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export matches/ }).click();
  const stream = await (await file).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk);
  const result = JSON.parse(Buffer.concat(chunks).toString());
  expect(result.selection.matched).toBe(1);
  expect(result.selection.placement.body).toBe('Moon');
  expect(result.records[0].placements).toHaveLength(26);
  expect(result.records[0].name).toBe(name);
  expect(result.selection).not.toHaveProperty('query');
  await fits(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  await first.getByRole('button', { name: / · Open/ }).click();
  await expect(page.locator('h1')).toHaveText(name ?? '');
  await expect(button(page, 'Save')).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel('Search public charts')).toHaveValue(name ?? '');
  await page.getByRole('link', { name: 'Saved' }).click();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
});

test('Home can compare two public charts without loading the catalogue on startup', async ({ page }) => {
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((e) => e.name.includes('/research/')),
    ),
  ).toBe(false);
  for (const slot of ['First', 'Second']) {
    await page.getByRole('button', { name: new RegExp('^' + slot + ' chart') }).click();
    const dialog = page.getByRole('dialog');
    await button(page, 'Public charts').click();
    await dialog.locator('.comparison-list button:enabled').first().click();
  }
  await button(page, 'Compare charts').click();
  await expect(page.getByRole('region', { name: 'Side by side charts' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Chart connections' })).toBeVisible();
  await fits(page);
});

test('an unavailable public file leaves Practice available and retries locally', async ({ page }) => {
  await page.route('**/research/public-charts.json', (route) => route.fulfill({ status: 503 }), { times: 1 });
  await page.getByRole('link', { name: 'Research' }).click();
  await expect(button(page, 'Try again')).toBeVisible();
  await option(page, 'Research source', 'Practice').click();
  await expect(page.locator('.research article')).toHaveCount(3);
  await option(page, 'Research source', 'Public charts').click();
  await button(page, 'Try again').click();
  await expect(page.locator('.research article')).toHaveCount(10);
});
