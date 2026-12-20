import { test, expect, type Page } from '@playwright/test';
import { button, fits, option, start } from './setup';

test.beforeEach(start);

const home = (page: Page) => page.getByRole('region', { name: 'Compare charts' });
const choose = (page: Page, slot: 'First' | 'Second') =>
  home(page)
    .getByRole('button', { name: new RegExp('^' + slot + ' chart') })
    .tap();

async function enter(page: Page, date: string, name: string, slot?: 'First' | 'Second') {
  if (slot) await choose(page, slot);
  const root = slot ? page.getByRole('dialog') : page.locator('main > .composer');
  const manual = root.getByRole('button', { name: 'Enter birth', exact: true });
  if (slot && (await manual.isVisible())) await manual.tap();
  await root.getByLabel('Birth date').fill(date);
  await root.getByLabel('Birth time').fill('17:30');
  await root.getByLabel('Birthplace').fill('New Delhi');
  await root.locator('.suggestions button').first().tap();
  await root.getByText('Optional details').tap();
  await root.getByLabel('Name', { exact: true }).fill(name);
  await root
    .getByRole('button', { name: slot ? 'Use ' + slot.toLowerCase() + ' chart' : 'Calculate chart' })
    .tap();
  if (!slot) {
    await button(page, 'Save').tap();
    await expect(button(page, 'Saved')).toBeVisible();
    await page.getByRole('link', { name: 'Home', exact: true }).tap();
  }
}

test('choose both saved charts on Home and keep the selected pair in Compare and Reports', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await enter(page, '2000-01-01', 'First example');
  await enter(page, '1998-02-03', 'Second example');
  await enter(page, '2002-03-05', 'Different example');
  await choose(page, 'First');
  const dialog = page.getByRole('dialog');
  const search = dialog.getByLabel('Search saved charts');
  await search.fill('2000-01-01');
  await dialog.getByRole('button', { name: /First example/ }).tap();
  await expect(button(page, 'Compare charts')).toBeDisabled();
  await choose(page, 'Second');
  await expect(dialog.getByRole('button', { name: /First example/ })).toBeDisabled();
  await search.fill('second');
  await dialog.getByRole('button', { name: /Second example/ }).tap();
  await expect(home(page)).toContainText('Second example');
  await button(page, 'Compare charts').tap();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('First example');
  await expect(button(page, 'Saved')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Ashtakoota .*36/ })).toBeVisible();
  await button(page, 'Charts').tap();
  await button(page, 'Compare').tap();
  await expect(page.getByLabel('Other chart').locator('option:checked')).toContainText('Second example');
  await button(page, 'Reports').tap();
  await option(page, 'Report type', 'Matching').tap();
  await expect(page.getByLabel('Second chart').locator('option:checked')).toContainText('Second example');
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await expect(home(page)).toContainText('First example');
  await button(page, 'Clear pair').tap();
  await expect(button(page, 'Compare charts')).toBeDisabled();
  await fits(page);
});

test('compare two new births on a phone without changing the single chart form or saving either', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.getByLabel('Birth date').fill('2001-06-14');
  await enter(page, '2000-01-01', 'North example', 'First');
  await enter(page, '1998-02-03', 'South example', 'Second');
  await fits(page);
  await button(page, 'Compare charts').tap();
  await expect(page.getByRole('heading', { name: /Ashtakoota .*36/ })).toBeVisible();
  await expect(
    page.locator('table.pair').last().getByRole('row').filter({ hasText: 'Nakshatra' }),
  ).toContainText('Swati');
  await button(page, 'Tamil Porutham').tap();
  await expect(page.getByText(/Rajju ·/)).toBeVisible();
  await fits(page);
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await expect(page.getByLabel('Birth date')).toHaveValue('2001-06-14');
  await page.getByRole('link', { name: 'Saved', exact: true }).tap();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
});
