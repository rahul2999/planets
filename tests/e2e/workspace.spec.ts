import { test, expect } from '@playwright/test';
import { start, radio, button, fits, option } from './setup';

test.beforeEach(start);

test('layout editing preserves the reading order, style and named copies', async ({ page }) => {
  await page.getByRole('button', { name: /^Sky snapshot/ }).tap();
  const cards = page.locator('article');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toHaveAttribute('id', 'view-D1');
  await expect(cards.last()).toHaveAttribute('id', 'view-D9');
  await button(page, 'Add chart').click();
  await page.getByPlaceholder('Search by name or division').fill('D10');
  await button(page, 'D10 · Dashamsha').click();
  await expect(cards.last()).toBeInViewport();
  await option(page, 'D10 display options', 'South Indian').click();
  await button(page, 'Edit layout').click();
  await button(page, 'Move D10 up').click();
  await radio(page, 'Two columns on wider screens').check();
  await button(page, 'Apply changes').click();
  await page.locator('.toolbar button').first().click();
  await page.getByLabel('Layout name').fill('Custom');
  await button(page, 'Save copy').click();
  await page.reload();
  await expect(cards.nth(1)).toHaveAttribute('id', 'view-D10');
  await expect(option(page, 'D10 display options', 'South Indian')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Custom').click();
  await page.getByRole('dialog').getByText('Career').click();
  await button(page, 'Collapse D9').click();
  await button(page, 'Jump to chart').click();
  await button(page, 'D9 · Navamsha').click();
  await expect(page.getByRole('group', { name: 'D9 display options' })).toBeInViewport();
  await button(page, 'D9 Navamsha · Replace chart').click();
  await button(page, 'D3 · Drekkana').click();
  await expect(cards.last()).toHaveAttribute('id', 'view-D3');
  await button(page, 'Edit layout').click();
  await button(page, 'Remove D3').click();
  await button(page, 'Apply changes').click();
  await expect(cards).toHaveCount(2);
});

test('keyboard and touch selection work at phone and desktop widths', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2000-01-01T12:00:00Z'));
  for (const width of [320, 390, 430, 844, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    await page.getByRole('link', { name: 'Home' }).click();
    await fits(page);
    await page.getByRole('button', { name: /^Sky snapshot/ }).click();
    await option(page, 'D1 display options', 'Wheel').tap();
    await page.locator('#view-D1 .Moon .disc').tap();
    await expect(page.locator('#view-D1 .reading')).toContainText('Moon in Libra');
    await page.locator('#view-D1 button.Jupiter').press('Enter');
    await expect(page.locator('#view-D1 .reading')).toContainText(/Jupiter (℞ )?in Aries/);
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
  await page.getByRole('button', { name: /^Sky snapshot/ }).click();
  await option(page, 'D1 display options', 'South Indian · Irregular').click();
  await page.reload();
  await expect(option(page, 'D1 display options', 'South Indian · Irregular')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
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

test('tap a house in standalone Quick transits and keep the real ascendant', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 790 });
  await button(page, 'Quick transits').tap();
  const dialog = page.getByRole('dialog', { name: 'Quick transits' });
  await dialog.getByLabel('Explore date').fill('2024-02-29');
  await dialog.getByLabel('Transit time').fill('12:00:00');
  const chart = dialog.getByRole('figure', { name: 'Transit chart' });
  const first = chart.locator('.transit-first strong');
  const asc = chart.locator('.asc-marker');
  await expect(chart.locator('.house-hit')).toHaveCount(12);
  await expect(asc).toHaveText('Asc · 3');
  await expect(first).toHaveText('H1 · Gemini');
  await expect(chart.locator('figcaption')).toContainText(/Moon.*H5/);
  const diagram = chart.locator('.kundli');
  const before = await diagram.boundingBox();
  await chart.locator('.house-hit[data-sign="8"]').tap();
  expect(await diagram.boundingBox()).toEqual(before);
  await expect(first).toHaveText('H1 · Sagittarius');
  await expect(chart.locator('.sign-tag').first()).toHaveText('H1 · 9');
  await expect(asc).toHaveText('Asc · 3');
  await expect(chart.locator('figcaption')).toContainText(/Moon.*H11/);
  await expect(chart.locator('figcaption')).toContainText(/Lagna · .*H7/);
  await chart.locator('.marker.Sun').tap();
  await expect(chart.locator('figcaption')).toContainText(/Sun.*H3/);
  await expect(first).toHaveText('H1 · Sagittarius');
  await dialog.getByRole('button', { name: 'Next year', exact: true }).tap();
  await expect(first).toHaveText('H1 · Sagittarius');
  await button(page, 'Transit Lagna').tap();
  await expect(chart.locator('.sign-tag').first()).toHaveClass(/asc-marker/);
  await expect(dialog.getByLabel('Explore date')).toHaveValue('2025-02-28');
  await fits(page);
});

test('standalone sky transits and Clear leave saved charts alone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 790 });
  const date = page.getByLabel('Birth date');
  await date.fill('1999-03-15');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('London');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await page.getByRole('link', { name: 'Home' }).click();
  await button(page, 'Quick transits').click();
  const dialog = page.getByRole('dialog', { name: 'Quick transits' });
  await expect(dialog.getByRole('figure', { name: 'Transit chart' })).toBeVisible();
  await dialog.getByLabel('Explore date').fill('2024-02-29');
  await dialog.getByRole('button', { name: 'Previous year' }).click();
  await expect(dialog.getByLabel('Explore date')).toHaveValue('2023-02-28');
  await expect(dialog.locator('.sky-position')).toHaveCount(12);
  await dialog.locator('.marker.Uranus').tap();
  await expect(dialog.locator('figcaption')).toContainText('Uranus');
  await dialog.getByRole('button', { name: 'Next year' }).click();
  await expect(dialog.locator('figcaption')).toContainText('Uranus');
  await fits(page);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(date).toHaveValue('1999-03-15');
  await button(page, 'Clear').click();
  await expect(date).toHaveValue('');
  await expect(page.getByLabel('Birthplace')).toHaveValue('');
  await expect(page.locator('.saved-row')).toHaveCount(1);
  await button(page, 'Clear saved charts').click();
  await button(page, 'Close').click();
  await page.locator('.saved-row .icon').click();
  await button(page, 'Delete chart').click();
  await expect(page.locator('.saved-row')).toHaveCount(0);
});
