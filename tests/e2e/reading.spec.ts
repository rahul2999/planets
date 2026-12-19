import { test, expect } from '@playwright/test';
import { start, button, fits } from './setup';

test.beforeEach(start);

test('calculates a known chart, switches reference settings and shows the changelog', async ({page}) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30:00');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await expect(page.locator('.summary')).toContainText('Gemini');
  await expect(page.locator('.summary')).toContainText('Libra');
  await expect(page.locator('.summary')).toContainText('Swati');
  await button(page, 'Positions').click();
  await expect(page.locator('main')).toContainText('Sagittarius 16° 30');
  await page.locator('.settings summary').click();
  await page.getByLabel('Ayanamsa').selectOption('Raman');
  await expect(page.locator('main')).not.toContainText('Sagittarius 16° 30');
  await page.getByRole('link', {name:'Changelog'}).click();
  await expect(page.getByRole('heading', {name:'Changelog'})).toBeVisible();
  await fits(page);
});

test('shows analysis, Panchang and two different charts on a phone', async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await button(page,'Edit').click();
  await page.getByLabel('Birth date').fill('2000-01-16');
  await button(page, 'Calculate chart').click();
  await button(page,'Analysis').click();
  await expect(page.getByText('Ashtakavarga',{exact:true})).toBeVisible();
  await button(page,'Panchang').click();
  await expect(page.locator('main')).toContainText('Tithi');
  await button(page,'Compare').click();
  const star = page.getByRole('row').filter({hasText:'Nakshatra'});
  await expect(star.locator('td').last()).toContainText('Swati');
  await expect(star.locator('td').first()).not.toContainText('Swati');
  await fits(page);
});
