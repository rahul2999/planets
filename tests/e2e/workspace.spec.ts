import { test, expect } from '@playwright/test';
import { start, button, fits } from './setup';

test.beforeEach(start);

test('layout editing preserves the reading order, style and named copies', async ({ page }) => {
  await button(page, 'Explore sample chart').tap();
  const cards = page.locator('article');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toHaveAttribute('id', 'view-D1');
  await expect(cards.last()).toHaveAttribute('id', 'view-D9');
  await button(page, 'Add chart').click();
  await page.getByPlaceholder('Search by name or division').fill('D10');
  await button(page, 'D10 · Dashamsha').click();
  await expect(cards.last()).toBeInViewport();
  await page.getByLabel('D10 chart style').selectOption('South Indian');
  await button(page, 'Edit layout').click();
  await button(page, 'Move D10 up').click();
  await page.getByLabel('Two columns on wider screens').check();
  await button(page, 'Apply changes').click();
  await page.locator('.toolbar button').first().click();
  await page.getByLabel('Layout name').fill('Custom');
  await button(page, 'Save copy').click();
  await page.reload();
  await expect(cards.nth(1)).toHaveAttribute('id', 'view-D10');
  await expect(page.getByLabel('D10 chart style')).toHaveValue('South Indian');
  await button(page, 'Custom').click();
  await page.getByRole('dialog').getByText('Career').click();
  await button(page, 'Collapse D9').click();
  await button(page, 'Jump to chart').click();
  await button(page, 'D9 · Navamsha').click();
  await expect(page.getByLabel('D9 chart style')).toBeInViewport();
  await button(page, 'D9 Navamsha · Replace chart').click();
  await button(page, 'D3 · Drekkana').click();
  await expect(cards.last()).toHaveAttribute('id', 'view-D3');
  await button(page, 'Edit layout').click();
  await button(page, 'Remove D3').click();
  await button(page, 'Apply changes').click();
  await expect(cards).toHaveCount(2);
});

test('keyboard and touch selection work at phone and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 430, 844, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    await page.getByRole('link', { name: 'Home' }).click();
    await fits(page);
    await button(page, 'Explore sample chart').click();
    if (width < 840) await page.getByLabel('D1 chart style').selectOption('Wheel');
    else await page.locator('#view-D1').getByRole('button', { name: 'Wheel' }).click();
    await page.locator('#view-D1 .Moon .disc').tap();
    await expect(page.locator('#view-D1 .reading')).toContainText('Moon in Pisces');
    await page.locator('#view-D1 summary').click();
    await page.locator('#view-D1 button.Jupiter').press('Enter');
    await expect(page.locator('#view-D1 .reading')).toContainText('Jupiter in Sagittarius');
    await fits(page);
    await button(page, 'Chart guide').click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await button(page, 'Dark theme').click();
  }
});

test('a chart for the current sky leaves the unfinished form intact', async ({ page }) => {
  await page.getByLabel('Birth date').fill('1999-03-15');
  await button(page, 'Chart for now').click();
  await expect(page.locator('h1')).toHaveText('Sky snapshot');
  await expect(page.locator('#view-D1')).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page.getByLabel('Birth date')).toHaveValue('1999-03-15');
});

test('chart language, larger text and the uneven layout survive a reload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await button(page, 'Appearance').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Chart names').selectOption('Hindi');
  await dialog.getByRole('slider').press('End');
  await dialog.getByLabel('Print heading').fill('Example print');
  await dialog.getByText(/Customize .* colors/).click();
  await dialog.getByLabel('accent', { exact: true }).fill('#883311');
  await button(page, 'Apply').click();
  await button(page, 'Explore sample chart').click();
  await page.getByLabel('D1 chart style').selectOption('South Indian · Irregular');
  await page.reload();
  await expect(page.getByLabel('D1 chart style')).toHaveValue('South Indian · Irregular');
  await expect(page.locator('#view-D9 h2')).toContainText('नवांश');
  await expect(page.locator('#view-D1 button.line').first()).toContainText('सूर्य');
  await expect(page.locator('html')).toHaveCSS('font-size', '18.75px');
  expect(
    await page.locator('.app').evaluate((x) => getComputedStyle(x).getPropertyValue('--accent').trim()),
  ).toBe('#883311');
  await expect(page.locator('.print-heading')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-heading')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  for (const width of [320, 390, 844, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    await fits(page);
  }
  await button(page, 'Appearance').click();
  await button(page, 'Reset all').click();
  await button(page, 'Apply').click();
  await expect(page.locator('.print-heading')).toHaveCount(0);
  await expect(page.locator('#view-D9 h2')).toContainText('Navamsha');
});
