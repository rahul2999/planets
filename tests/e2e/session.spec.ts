import { test, expect, type Page } from '@playwright/test';
import { start, radio, button, fits } from './setup';
test.beforeEach(start);
async function save(page: Page, name: string) {
  await page.getByLabel('Birth date').fill('1999-03-31');
  await page.getByLabel('Birth time').fill('12:00');
  await page.getByLabel('Birthplace').fill('Paris');
  await page.locator('.suggestions button').first().click();
  await page.getByText('Optional details').click();
  await page.getByLabel('Name', { exact: true }).fill(name);
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.getByRole('link', { name: 'Saved' }).click();
}
test('a private session isolates charts and settings from the normal library', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await save(page, 'Public example');
  await button(page, 'Organize Public example').click();
  await page.getByRole('dialog').getByLabel('Folder').fill('Example');
  await page.getByLabel('Tags').fill('test');
  await radio(page, 'Favourite').check();
  await button(page, 'Update chart').click();
  await expect(page.locator('.saved-row')).toContainText('Example · test');
  await radio(page, 'Favourites').check();
  await fits(page);
  const storage = await page.evaluate(() => JSON.stringify(localStorage));
  await button(page, 'Start private session').click();
  await button(page, 'Continue privately').click();
  await expect(page.locator('.saved-row')).toHaveCount(0);
  await page.getByRole('link', { name: 'Charts' }).click();
  await button(page, 'Tools').click();
  await button(page, 'Pin Shadbala').click();
  await button(page, 'Close').click();
  await expect(button(page, 'Open pinned Shadbala')).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).click();
  await save(page, 'Session example');
  await expect(page.locator('.saved-row')).toContainText('Session example');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toEqual(storage);
  await button(page, 'End session').click();
  await button(page, 'Clear private session').click();
  await expect(page.locator('.saved-row')).toContainText('Public example');
  await page.reload();
  await expect(page.locator('.saved-row')).toHaveCount(1);
});
test('replaces matching records after review, supports copies and confirms clear', async ({ page }) => {
  await save(page, 'Example');
  await button(page, 'Back up charts').click();
  const dl = page.waitForEvent('download');
  await button(page, 'Export JSON (1)').click();
  const json = await (await dl).path();
  await page.locator('input[type=file]').setInputFiles(json);
  await page.getByLabel('Duplicates').selectOption('Replace');
  await button(page, 'Save records (1)').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.saved-row')).toHaveCount(1);
  await button(page, 'Organize Example').click();
  await button(page, 'Duplicate').click();
  await expect(page.locator('.saved-row')).toHaveCount(2);
  await button(page, 'Clear saved charts').click();
  await button(page, 'Close').click();
  await expect(page.locator('.saved-row')).toHaveCount(2);
  await button(page, 'Clear saved charts').click();
  await button(page, 'Delete all charts').click();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
});

test('dated notes follow a working chart and portable layouts skip name collisions', async ({ page }) => {
  await save(page, 'One');
  await page.getByRole('link', { name: 'Charts' }).click();
  await page.locator('.toolbar button').first().click();
  await page.getByLabel('Layout name').fill('Shared');
  await button(page, 'Save copy').click();
  await button(page, 'Timing').click();
  await page.getByLabel('Explore date').fill('2024-04-01');
  await page.getByText(/Private timeline notes/).click();
  await page.getByLabel('Note for 2024-04-01').fill('Example milestone');
  await button(page, 'Add dated note').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.getByRole('link', { name: 'Saved' }).click();
  await button(page, 'Back up charts').click();
  const charts = page.getByRole('dialog').locator('.choices').getByRole('radiogroup');
  await expect(charts).toHaveCount(2);
  await charts.first().getByRole('radio', { name: 'Off' }).tap();
  await expect(button(page, 'Export JSON (1)')).toBeEnabled();
  await expect(charts.last().getByRole('radio', { name: 'On' })).toBeChecked();
  await charts.first().getByRole('radio', { name: 'On' }).tap();
  await radio(page, /Include named layouts/).check();
  const dl = page.waitForEvent('download');
  await button(page, 'Export JSON (2)').click();
  const file = await (await dl).path();
  for (let i = 0; i < 2; i++) {
    if (i === 0) await page.evaluate(() => localStorage.removeItem('planets.layouts.1'));
    await page.locator('input[type=file]').setInputFiles(file);
    await radio(page, /Add 1 layouts/).check();
    await button(page, 'Save records (0)').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem('planets.layouts.1') ?? '{}').layouts.length),
    ).toEqual(1);
  }
  await page.getByLabel('Find saved charts').fill('milestone');
  await expect(page.locator('.saved-row')).toHaveCount(1);
});

test('the print heading follows hide details and stays out of private sessions', async ({ page }) => {
  await button(page, 'Appearance').click();
  await page.getByLabel('Print heading').fill('Example heading');
  await button(page, 'Apply').click();
  await save(page, 'Test chart');
  await page.getByRole('link', { name: 'Charts', exact: true }).click();
  await expect(page.locator('.print-heading')).toHaveCount(1);
  await button(page, 'Hide details').click();
  await expect(page.locator('.print-heading')).toHaveCount(0);
  await page.getByRole('link', { name: 'Saved', exact: true }).click();
  await button(page, 'Start private session').click();
  await button(page, 'Continue privately').click();
  await button(page, 'Appearance').click();
  await expect(page.getByLabel('Print heading')).toHaveValue('');
});
