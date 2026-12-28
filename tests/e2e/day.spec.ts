import { test, expect } from '@playwright/test';
import { button, option, fits, start } from './setup';
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await start({ page });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Panchang').click();
  await page.getByLabel('Panchang date').fill('2025-06-09');
});
test('filter the sunrise timeline and find the selected time', async ({ page }) => {
  await page.getByText('Daily timeline', { exact: true }).click();
  const panel = page.getByRole('region', { name: 'Sunrise timeline' });
  await expect(panel).toContainText('Gemini Lagna');
  await option(page, 'Timeline Hora', 'Moon').click();
  await expect(panel).not.toContainText('Sun Hora');
  await button(page, 'Jump to active interval').click();
  await expect(panel.locator('[aria-current=time]')).toContainText('Abhijit');
  await fits(page);
});
