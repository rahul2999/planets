import { test, expect } from '@playwright/test';
import { button, option, start, fits } from './setup';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await start({ page });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Predictions').click();
});

test('explains the clues and follows a planet into the correct house profile', async ({ page }) => {
  const region = page.getByRole('region', { name: 'Predictions' });
  await expect(region).toContainText('Rules the rising sign');
  await region.getByText('What makes a placement stand out?').click();
  await expect(region).toContainText('3°');
  await fits(page);
  await page.reload();
  await option(page, 'Prediction view', 'All planets').click();
  await expect(region.getByRole('article')).toHaveCount(9);
  const moon = region.getByRole('article', { name: 'Moon in house 5' });
  await expect(moon).toContainText('Swati');
  await expect(moon).toContainText('Watch for');
  await fits(page);
  await moon.getByRole('button').click();
  await expect(option(page, 'House to study', 'H5')).toHaveAttribute('aria-pressed', 'true');
});
