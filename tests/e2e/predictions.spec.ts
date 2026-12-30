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

test('read a period, step across a boundary and restore the same pair on reload', async ({ page }) => {
  await option(page, 'Prediction view', 'Dashas').click();
  const date = page.getByLabel('Dasha date', { exact: true });
  const result = page.getByRole('region', { name: 'Combined outlook' });
  await date.fill('2000-01-01');
  await expect(result.getByRole('heading')).toContainText('Rahu /');
  await expect(button(page, 'Previous Antardasha')).toBeDisabled();
  await expect(result).toContainText('Asia/Kolkata');
  const initial = await result.getByRole('heading').innerText();
  await button(page, 'Next Antardasha').click();
  await expect(result.getByRole('heading')).not.toHaveText(initial);
  const next = await result.getByRole('heading').innerText();
  await page.reload();
  await expect(result.getByRole('heading')).toHaveText(next);
  await button(page, 'Previous Antardasha').click();
  await expect(result.getByRole('heading')).toHaveText(initial);
  await date.fill('2024-04-08');
  await expect(page.getByRole('region', { name: 'Vimshottari outlook' })).toContainText('12:00:00');
  const comparison = page.getByRole('region', { name: 'Subperiod comparison' });
  await expect(comparison.getByRole('button')).toHaveCount(9);
  await comparison.getByRole('button').last().click();
  await expect(result).toBeFocused();
  await expect(result.locator('.tone')).toHaveText(/Supportive|Challenging|Mixed|No clear lean/);
  await result.getByText('How to read this period').click();
  await expect(result).toContainText('120 Dasha years');
  await fits(page);
  await date.fill('1990-01-01');
  await expect(page.getByRole('alert')).toContainText('valid local day');
  await button(page, 'Now').click();
  await expect(comparison.getByRole('button', { pressed: true })).toContainText('Now');
});
test('jump from Timing to the birth balance and a nested Antardasha', async ({ page }) => {
  await button(page, 'Timing').click();
  await page.locator('.periods').first().locator('button').first().click();
  await button(page, 'Read Mahadasha').first().click();
  await expect(page.getByLabel('Dasha date', { exact: true })).toHaveValue('2000-01-01');
  await button(page, 'Timing').click();
  await page.locator('.periods').first().locator('button').first().click();
  await page.locator('.periods .periods').first().locator('button').last().click();
  await button(page, 'Read Antardasha').click();
  await expect(page.getByRole('region', { name: 'Combined outlook' }).getByRole('heading')).toHaveText(
    'Rahu / Mars',
  );
});
