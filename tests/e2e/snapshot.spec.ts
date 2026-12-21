import { expect, test } from '@playwright/test';
import { start, button, fits } from './setup';

test.use({ timezoneId: 'America/New_York', viewport: { width: 320, height: 760 } });
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-07-01T22:05:10Z'));
  await start({ page });
});

test('snapshot uses London without guessing the device city, refreshes and freezes on save', async ({
  page,
}) => {
  const heading = page.locator('.record-title');
  await page.getByLabel('Birthplace').fill('Tokyo');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Sky snapshot · London').tap();
  await expect(heading).toContainText('1 Jul 2025 · 23:05:10 · London, UK');
  await expect(page.getByRole('group', { name: 'Chart tools' })).toBeVisible();
  await page.clock.setFixedTime(new Date('2025-07-02T03:15:35Z'));
  await button(page, 'Refresh sky').tap();
  await expect(heading).toContainText('2 Jul 2025 · 04:15:35');
  await button(page, 'Save').tap();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.clock.setFixedTime(new Date('2025-07-02T09:45:00Z'));
  await page.getByRole('link', { name: 'Home' }).tap();
  await expect(page.getByLabel('Birthplace')).toHaveValue(/Tokyo/);
  await page.getByRole('link', { name: 'Charts' }).tap();
  await expect(heading).toContainText('2 Jul 2025 · 04:15:35');
  await fits(page);
});

test('direct charts and the Panchang restore a manually selected city and its local day', async ({
  page,
}) => {
  await page.goto('./#charts');
  await expect(page.locator('h1')).toHaveText('Sky snapshot');
  await button(page, 'Change city').click();
  await page.getByLabel('Search cities').fill('Tokyo');
  await page.locator('.choices button').first().click();
  const heading = page.locator('.record-title');
  await expect(heading).toContainText('2 Jul 2025 · 07:05:10 · Tokyo');
  await page.reload();
  await expect(heading).toContainText('2 Jul 2025 · 07:05:10 · Tokyo');
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: /Change city, Tokyo/ })).toBeVisible();
  await button(page, 'Chart for now').tap();
  await expect(heading).toContainText('Tokyo');
});

test('a permitted device position takes precedence over London without storing coordinates', async ({
  page,
  context,
}) => {
  await context.setGeolocation({ latitude: 40.71, longitude: -74.01 });
  await context.grantPermissions(['geolocation']);
  await page.reload();
  await button(page, 'Sky snapshot · Current location').tap();
  await expect(page.locator('.record-title')).toContainText('1 Jul 2025 · 18:05:10 · Current location');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('40.71');
});

test('a country file finds a small town and restores the sky location without sending a search', async ({
  page,
}) => {
  const paths: string[] = [];
  page.on('request', (r) => paths.push(r.url()));
  await page.goto('./#charts');
  await button(page, 'Change city').click();
  await button(page, 'More places by country').click();
  await page.getByLabel('Filter countries').fill('Andorra');
  await page.getByRole('button', { name: /^Andorra/ }).click();
  await page.getByLabel('Find a town or site').fill('Xixerella');
  await page.getByRole('button', { name: /^Xixerella/ }).click();
  await expect(page.locator('.record-title')).toContainText('Xixerella');
  await page.reload();
  await expect(page.locator('.record-title')).toContainText('Xixerella');
  expect(paths.filter((x) => x.includes('/places/'))).toHaveLength(1);
  expect(paths.some((x) => x.toLowerCase().includes('xixerella'))).toBe(false);
  await fits(page);
});
