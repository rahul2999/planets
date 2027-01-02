import { test, expect, type Page } from '@playwright/test';
import { button, fits, option, radio, start } from './setup';

test.beforeEach(start);

async function calculate(page: Page) {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().tap();
  await expect(page.getByLabel('Name', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).not.toHaveAttribute('required');
  await expect(page.locator('details.optional')).not.toHaveAttribute('open');
  await page.getByLabel('Name', { exact: true }).fill('Reload example');
  await button(page, 'Calculate chart').tap();
  await expect(page.locator('h1')).toHaveText('Reload example');
}

test('refresh an unsaved reading with the same planet, house, scroll position and tab', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await calculate(page);
  await page.getByLabel('D1 first house or Rashi').selectOption('8');
  await page.locator('#view-D1 button.Moon').tap();
  const target = page.locator('#view-D9 .reading');
  await expect(target).toContainText('Moon');
  await target.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeGreaterThan(400);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Reload example');
  await expect(page.getByLabel('D1 first house or Rashi')).toHaveValue('8');
  await expect(target).toContainText('Moon');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, 0);
  await button(page, 'Analysis').tap();
  await button(page, 'Hide details').tap();
  await page.reload();
  await expect(button(page, 'Analysis')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('h1')).toHaveText('Birth chart');
  await button(page, 'Show details').tap();
  await expect(page.locator('h1')).toHaveText('Reload example');
  expect(page.url()).toMatch(/planets\/#charts$/);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Reload example');
  await page.getByRole('link', { name: 'Saved' }).tap();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
  await fits(page);
});

test('refresh a saved record by ID and fall back to the sky if another tab deletes it', async ({
  page,
  context,
}) => {
  await calculate(page);
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await button(page, 'Summary').tap();
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Reload example');
  await expect(button(page, 'Saved')).toBeVisible();
  await expect(button(page, 'Summary')).toHaveAttribute('aria-pressed', 'true');
  const other = await context.newPage();
  await start({ page: other });
  await other.getByRole('link', { name: 'Charts' }).tap();
  await expect(other.locator('h1')).toHaveText('Sky snapshot');
  await other.getByRole('link', { name: 'Saved' }).tap();
  await button(other, 'Clear saved charts').tap();
  await button(other, 'Delete all charts').tap();
  await expect(other.getByText('No saved charts yet')).toBeVisible();
  await other.close();
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('no longer available');
  await expect(page.locator('h1')).toHaveText('Sky snapshot');
  await expect(button(page, 'Charts')).toHaveAttribute('aria-pressed', 'true');
});

test('private sessions never restore a birth on reload', async ({ page }) => {
  await page.getByRole('link', { name: 'Saved' }).tap();
  await button(page, 'Start private session').tap();
  await button(page, 'Continue privately').tap();
  await calculate(page);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Sky snapshot');
  await expect(page.locator('main')).not.toContainText('Reload example');
});

test('refresh a custom report without re-enabling identifying fields', async ({ page }) => {
  await calculate(page);
  await button(page, 'Reports').tap();
  await option(page, 'Report type', 'Divisional charts').tap();
  await page.getByText('Choose report sections and charts').tap();
  await radio(page, 'D10 · Dashamsha').tap();
  await page.getByText('Options · Personal details hidden').click();
  await page.getByRole('combobox', { name: 'Paper', exact: true }).selectOption('Letter');
  await radio(page, 'Include names').tap();
  const preview = page.getByRole('region', { name: 'Printable report' });
  await expect(preview).toContainText('Reload example');
  await page.reload();
  await expect(preview).toContainText('D10 · Dashamsha');
  await page.getByText('Options · Personal details hidden').click();
  await expect(page.getByRole('combobox', { name: 'Paper', exact: true })).toHaveValue('Letter');
  await expect(preview).not.toContainText('Reload example');
  await expect(radio(page, 'Include names', 'Off')).toBeChecked();
});
