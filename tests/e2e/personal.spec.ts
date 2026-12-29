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
test('follow the placements in a guided reading', async ({ page }) => {
  await button(page, 'Summary').click();
  await page.getByText('Guided readings · D1 and D9').click();
  for (const topic of ['Rahu', 'Ketu', 'Atmakaraka', 'Cancellations']) {
    await option(page, 'Reading topic', topic).click();
    if (topic === 'Atmakaraka') await option(page, 'Karaka scheme', '8 bodies').click();
    const parts = page.locator('.guide-pair section');
    await expect(parts).toHaveCount(2);
    for (const part of await parts.all()) {
      await part.locator('summary').first().click();
      await expect(part.locator('li').first()).toContainText(/H\d/);
    }
    await fits(page);
  }
});
test('search visual references and focus the star map', async ({ page }) => {
  await button(page, 'Explore').click();
  await option(page, 'Advanced tool', 'References').click();
  const input = page.getByLabel('Search references');
  await input.fill('Swati');
  await expect(page.locator('.reference dd')).toContainText('Chest');
  await input.clear();
  await option(page, 'Nara region', 'Hands').click();
  await expect(page.locator('.reference dt')).toHaveCount(3);
  await option(page, 'Reference topic', 'Fingers').click();
  await expect(page.locator('.reference dt')).toHaveCount(4);
  await option(page, 'Reference topic', 'Rulers').click();
  await input.fill('D30');
  await expect(page.locator('.reference dt').first()).toContainText('D30');
  await fits(page);
});
