import { test, expect } from '@playwright/test';
import { start, button, fits } from './setup';
test.beforeEach(start);
test('historical input is isolated from the birth form', async ({ page }) => {
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.getByLabel('Birth date').fill('1998-05-16');
    const details = page.getByText('Optional details');
    await details.click();
    await button(page, 'Julian and historical dates').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Latitude').fill('28');
    await dialog.getByLabel('Longitude').fill('77');
    await expect(dialog).toContainText('JD 2451545.000000');
    await dialog.getByRole('combobox', { name: 'Calendar', exact: true }).selectOption('Julian');
    await dialog.getByLabel('Year', { exact: true }).fill('4713');
    await dialog.getByRole('combobox', { name: 'Era', exact: true }).selectOption('BCE');
    await expect(dialog).toContainText('JD 0.000000');
    await dialog.getByLabel('Historical division').selectOption('D9');
    const asc = dialog.locator('.asc-marker');
    const label = await asc.textContent();
    await dialog.getByLabel('D9 first house or Rashi').selectOption({ index: 5 });
    await expect(asc).toHaveText(label ?? '');
    await expect(dialog.locator('.sign-tag').nth(7)).toHaveText(label ?? '');
    await button(page, 'Reset D9 first house').click();
    await dialog.locator('.house-hit[data-sign="8"]').click();
    await expect(dialog.getByLabel('D9 first house or Rashi')).toHaveValue('8');
    await button(page, 'Reset D9 first house').click();
    await expect(dialog.getByRole('region', { name: 'Historical positions' }).getByRole('row')).toHaveCount(
      11,
    );
    expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
    await dialog.getByLabel('Year', { exact: true }).fill('0');
    await expect(dialog).toContainText('Year zero');
    await expect(dialog.getByRole('region', { name: 'Historical positions' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByLabel('Birth date')).toHaveValue('1998-05-16');
    await details.click();
    await fits(page);
  }
});
