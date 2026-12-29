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
