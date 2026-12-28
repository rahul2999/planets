import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';
test.beforeEach(start);
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Explore').click();
});

test('connect natal and divisional stars with the day and search all quarters', async ({ page }) => {
  await option(page, 'Advanced tool', 'Nakshatras').click();
  const stars = page.getByRole('region', { name: 'Moon across charts' });
  await expect(stars).toContainText('Swati');
  await expect(stars).toContainText('Revati');
  await option(page, 'Browse star from', 'D9').click();
  await expect(page.getByRole('region', { name: 'Revati Padas' })).toBeVisible();
  await page.getByLabel('Star, deity', { exact: false }).fill('Aditi');
  await expect(page.getByRole('region', { name: 'Punarvasu Padas' })).toBeVisible();
  await option(page, 'Study planet', 'Mars').click();
  await expect(page.getByRole('region', { name: 'Mars · Latta and aspects' })).toContainText('D9');
  await fits(page);
  await button(page, 'Panchang').click();
  await page.getByText('Tara Bala from each planet').click();
  await expect(page.getByRole('region', { name: 'Tara Bala by graha' }).getByRole('row')).toHaveCount(10);
  await fits(page);
});
test('compare historical boundaries and change the angular reference', async ({ page }) => {
  await option(page, 'Advanced tool', 'Nakshatras').click();
  await page.getByText('Compare unequal Nakshatras').click();
  await expect(page.getByRole('region', { name: 'Star boundaries' })).toContainText('Vishakha');
  await page.getByText('All ending longitudes').click();
  await expect(page.getByRole('region', { name: 'Ending points' })).toContainText('280°56′30″');
  await page.getByText('Lunar subdivisions and graha Tithis').click();
  await expect(page.getByRole('region', { name: 'Chandra subdivisions' })).toContainText('Kriya');
  await option(page, 'Tithi origin', 'Jupiter').click();
  await option(page, 'Amsha division', 'D60').click();
  await expect(page.getByRole('region', { name: 'Graha Amsha and Tithi' })).toContainText('Arc from Jupiter');
  await fits(page);
});
