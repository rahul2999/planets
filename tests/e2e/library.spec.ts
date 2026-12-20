import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';

test.beforeEach(start);

test('birthplace stays separate, and JSON survives a fresh library', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2001-01-01');
  await page.getByLabel('Birth time').fill('10:00');
  await page.getByLabel('Birthplace').fill('Chennai');
  await page.locator('.suggestions button').first().click();
  await page.getByText('Optional details').click();
  await page.getByLabel('Name', { exact: true }).fill('Example');
  await page.getByRole('button', { name: /Change city/ }).click();
  await page.getByLabel('Search cities').fill('Tokyo');
  await page.getByRole('dialog').locator('.choices button').first().click();
  await expect(page.getByLabel('Birthplace')).toHaveValue(/Chennai/);
  await button(page, 'Calculate chart').click();
  await expect(page.locator('h1')).toHaveText('Example');
  expect(page.url()).toMatch(/planets\/#charts$/);
  await expect(page.locator('#view-D1')).toBeVisible();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  const download = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const file = await (await download).path();
  await page.reload();
  await page.getByRole('link', { name: 'Saved' }).click();
  const again = page.waitForEvent('download');
  await button(page, 'Export JSON for Example').click();
  expect((await again).suggestedFilename()).toBe('planets-chart.json');
  await button(page, 'Back up charts').click();
  const backup = page.waitForEvent('download');
  await button(page, 'Export JSON (1)').click();
  const library = await (await backup).path();
  await page.locator('input[type=file]').setInputFiles(library);
  await expect(button(page, 'Save records (0)')).toBeDisabled();
  await button(page, 'Close').click();
  await button(page, 'Delete Example').click();
  await button(page, 'Delete chart').click();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(library);
  await button(page, 'Save records (1)').click();
  await expect(button(page, 'Delete Example')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.locator('h1')).toHaveText('Example');
  await expect(page.locator('.chart-title')).toContainText('Chennai');
  await expect(button(page, 'Save')).toBeEnabled();
});

test('downloads a positions table and a calendar event locally', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await option(page, 'D1 display options', 'East Indian').click();
  await page.getByLabel('D1 first house or Rashi').selectOption('4');
  const svg = page.waitForEvent('download');
  await button(page, 'Download D1 SVG').click();
  const diagram = await svg;
  expect(diagram.suggestedFilename()).toBe('planets-D1.svg');
  const content = await readFile(await diagram.path(), 'utf8');
  expect(content).toContain('Asc · Gem');
  expect(content).toContain('H1 · Leo');
  await button(page, 'Positions').click();
  const csv = page.waitForEvent('download');
  await button(page, 'Export CSV').click();
  expect((await csv).suggestedFilename()).toBe('planets.csv');
  await button(page, 'Timing').click();
  await page.locator('.periods button').first().click();
  const ics = page.waitForEvent('download');
  await button(page, 'Export ICS').click();
  expect((await ics).suggestedFilename()).toBe('planets-Mahadasha.ics');
  await fits(page);
});

test('loads the local index only on demand and filters saved charts by Moon and star', async ({ page }) => {
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.includes('/atlas-')),
    ),
  ).toBe(false);
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.getByRole('link', { name: 'Saved' }).click();
  await page.getByLabel('Moon sign').selectOption('Aries');
  await expect(page.getByText('No matching charts.')).toBeVisible();
  await page.getByLabel('Moon sign').selectOption('Libra');
  await page.getByLabel('Nakshatra').selectOption('Swati');
  await expect(page.locator('.saved-row')).toContainText('Libra · Swati');
});
