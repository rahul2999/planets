import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';

test.beforeEach(start);
test('compare without storing either birth, reverse the order and export both traditions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  for (const date of ['2000-01-01', '1998-02-03']) {
    const root = date === '2000-01-01' ? page.locator('main > .composer') : page.getByRole('dialog');
    await root.getByLabel('Birth date').fill(date);
    await root.getByLabel('Birth time').fill('17:30');
    await root.getByLabel('Birthplace').fill('New Delhi');
    await root.locator('.suggestions button').first().click();
    if (date === '2000-01-01') {
      await button(page, 'Calculate chart').click();
      await page.getByRole('link', { name: 'Home', exact: true }).click();
      await page.getByRole('button', { name: /^Use open chart/ }).click();
      await page.getByRole('button', { name: /^Second chart/ }).tap();
    } else await button(page, 'Use second chart').click();
  }
  await button(page, 'Compare charts').click();
  await expect(page.getByRole('heading', { name: /Ashtakoota .*36/ })).toBeVisible();
  await fits(page);
  await button(page, 'Swap roles').click();
  await button(page, 'Tamil Porutham').click();
  await expect(page.getByText(/Rajju ·/)).toBeVisible();
  const download = page.waitForEvent('download');
  await button(page, 'Export matching report').click();
  expect((await download).suggestedFilename()).toBe('planets-matching.txt');
  await fits(page);
  await button(page, 'Reports').click();
  await option(page, 'Report type', 'Matching').click();
  await expect(page.getByRole('region', { name: 'Printable report' })).toContainText('Tamil Porutham');
  await fits(page);
  await page.getByRole('link', { name: 'Saved' }).click();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
});
