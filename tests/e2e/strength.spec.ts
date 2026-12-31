import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';
test.beforeEach(start);
test('review all six strengths, export the table and reduce Saturn points', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Analysis').click();
  const grid = page.getByRole('region', { name: 'Shadbala components' });
  await expect(grid.getByRole('row')).toHaveCount(8);
  await grid.getByRole('button', { name: 'Mercury' }).click();
  const mercury = grid.getByRole('row').filter({ hasText: 'Mercury' });
  await expect(mercury).toContainText('6.63 / 7.00');
  await expect(mercury).toContainText('94.8%');
  await expect(mercury).toContainText('Below');
  await expect(page.locator('.strength-readout')).toContainText('Mercury · 0.37 Rupas below');
  await expect(page.locator('.strength-example')).toContainText('During Mercury periods · H7');
  await expect(page.locator('.strength-example')).toContainText('Confirm the details in writing');
  await expect(page.locator('.six-strengths strong')).toHaveCount(6);
  await page.getByText('Compare all six strengths in Virupas').click();
  await expect(
    page.getByRole('region', { name: 'All Shadbala values' }).getByRole('columnheader'),
  ).toHaveCount(11);
  const arithmetic = page.getByText(/How these strengths add up · Mercury/);
  await expect(arithmetic).toBeVisible();
  await expect(grid.locator('..').locator('dl')).toHaveCount(0);
  await arithmetic.click();
  await expect(page.getByText(/Mercury requires 420 Virupas/)).toBeVisible();
  await page.getByText('Other planetary strengths and states').click();
  await page.getByText(/Bhava Bala · twelve/).click();
  await expect(page.getByRole('region', { name: 'House strengths' }).getByRole('row')).toHaveCount(13);
  const download = page.waitForEvent('download');
  await button(page, 'Strength CSV').click();
  expect((await download).suggestedFilename()).toBe('shadbala.csv');
  const stars = page.getByRole('region', { name: 'Tara Bala table' });
  await expect(stars.locator('.tara-stars>div')).toHaveCount(27);
  await expect(stars.locator('.tara-stars strong')).toHaveCount(10);
  const janma = stars.getByRole('row').filter({ hasText: 'Janma' });
  await expect(janma).toContainText('SwatiMoon 4');
  await expect(janma).toContainText('ArdraLagna 3');
  await expect(janma).toContainText('Familiar routines');
  await expect(stars.getByRole('row').filter({ hasText: 'Pratyak' })).toContainText('A misunderstanding');
  const points = page.getByRole('region', { name: 'Ashtakavarga scores' });
  await expect(points.getByRole('button')).toHaveCount(84);
  await expect(points.locator('tbody tr').first()).toContainText('Gemini · H1');
  await expect(points.locator('tbody tr').first()).toContainText('23 Below avg');
  await expect(points.locator('tbody tr').nth(1)).toContainText('Rahu');
  await points.getByRole('button', { name: 'Me 8 points for Mercury in Scorpio' }).click();
  await expect(points.getByRole('status')).toContainText(
    'Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna',
  );
  await expect(points.getByRole('status')).toContainText('reaching a clear agreement');
  await option(page, 'Ashtakavarga order', 'Sign').click();
  await expect(points.locator('tbody tr').first()).toContainText('Aries · H11');
  await expect(points.getByRole('status')).toContainText('Mercury · Scorpio');
  for (const region of [grid, stars, points])
    expect(await region.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByText(/Trikona, Ekadhipatya/).click();
  await option(page, 'Reduce scores for', 'Saturn').click();
  await option(page, 'Rule group', 'Dosha checks').click();
  await button(page, 'Show Kemadruma in D1').click();
  await expect(page.getByText(/Inspect Kemadruma/)).toBeVisible();
  await expect(page.locator('.rule-chart .active')).toHaveCount(6);
  await fits(page);
});
