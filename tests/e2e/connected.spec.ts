import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';
test.beforeEach(start);
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
});
test('inspect either side of a major change from the transit clock', async ({ page }) => {
  await button(page, 'Transits').click();
  await page.getByLabel('Explore date').fill('2025-03-01');
  await page.getByText('Period changes · Mahadasha and Antardasha').click();
  await option(page, 'Junction type', 'Major changes').click();
  await expect(page.getByText(/Both periods change/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Lords and birth stars' }).getByRole('row')).toHaveCount(3);
  await expect(page.getByRole('region', { name: 'Transits at the junction' }).getByRole('row')).toHaveCount(
    10,
  );
  await option(page, 'Junction side', 'Before').click();
  await button(page, 'Open this transit chart').click();
  const before = await page.getByLabel('Transit time').inputValue();
  await option(page, 'Junction side', 'After').click();
  await button(page, 'Open this transit chart').click();
  expect(await page.getByLabel('Transit time').inputValue()).not.toBe(before);
  await button(page, 'Back to search date').click();
  await expect(page.getByLabel('Explore date')).toHaveValue('2025-03-01');
  await fits(page);
});
test('annual Mudda matches the progressed Moon and stays specific to solar years', async ({ page }) => {
  await button(page, 'Explore').click();
  await option(page, 'Advanced tool', 'Events').click();
  await page.getByLabel('Search date', { exact: true }).fill('2025-03-01');
  await page.getByText(/Mudda Dasha ·/).click();
  const table = page.getByRole('region', { name: 'Mudda periods' });
  await expect(page.getByText(/25 completed years/)).toBeVisible();
  await page.getByText(/Compressed Vimshottari/).click();
  await option(page, 'Starting point', 'Progressed Moon').click();
  const times = (label: string) =>
    page.getByRole('region', { name: label }).locator('tbody tr').allTextContents();
  await expect(table).toBeVisible();
  expect(await times('Mudda periods')).toEqual(await times('One cycle'));
  await fits(page);
  await option(page, 'Compress cycle to', 'Days').click();
  await expect(table).toHaveCount(0);
});
test('read a single transit from three origins with shared contributions', async ({ page }) => {
  await button(page, 'Transits').click();
  await page.getByLabel('Explore date').fill('2025-03-01');
  await page.getByText('Ashtakavarga · three references').click();
  const panel = page.getByRole('region', { name: /contributions and reductions/ });
  await expect(panel.getByRole('row')).toHaveCount(8);
  const snapshot = await panel.innerText();
  await page.getByRole('button', { name: /Moon · Libra → H/ }).click();
  await expect(page.getByLabel('Count houses from')).toHaveValue('1');
  await page.getByRole('button', { name: /Mahadasha · .* → H/ }).click();
  expect(await panel.innerText()).toBe(snapshot);
  await option(page, 'Ashtakavarga transit', 'Rahu').click();
  await expect(page.getByText(/Nodes have no separate BAV/)).toBeVisible();
  await fits(page);
});
