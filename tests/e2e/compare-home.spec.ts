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
  await expect(root.getByLabel('Name', { exact: true })).toBeVisible();
  await expect(root.getByLabel('Name', { exact: true })).not.toHaveAttribute('required');
  await expect(root.locator('details.optional')).not.toHaveAttribute('open');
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
  await expect(page).toHaveURL(/#charts\/pair$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Compare charts');
  await expect(page.getByRole('group', { name: 'Chart tools' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Chart connections' })).toContainText('Cross-chart aspects');
  await expect(page.getByRole('heading', { name: /Ashtakoota .*36/ })).toBeVisible();
  await button(page, 'Open first chart').tap();
  await expect(button(page, 'Saved')).toBeVisible();
  await button(page, 'Profile').tap();
  await option(page, 'House to study', 'H7').click();
  await expect(page.getByRole('region', { name: 'Personal profile' })).toContainText(
    'Partnership and agreements',
  );
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await expect(home(page)).toContainText('Second example');
  await button(page, 'Compare charts').tap();
  await button(page, 'Reports').tap();
  await option(page, 'Report type', 'Matching').tap();
  await expect(page.getByRole('region', { name: 'Printable report' })).toContainText('Tamil Porutham');
  await page.reload();
  await expect(page.getByRole('region', { name: 'Printable report' })).toContainText('Tamil Porutham');
  await expect(page.getByRole('link', { name: 'Charts', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await button(page, 'Back to single chart').tap();
  await expect(page.locator('h1')).toContainText('First example');
  await expect(option(page, 'House to study', 'H7')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await expect(home(page)).toContainText('First example');
  await expect(home(page)).toContainText('Second example');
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
  const pair = page.getByRole('region', { name: 'Side by side charts' });
  const figures = pair.locator('figure');
  await expect(figures).toHaveCount(2);
  await expect(pair.locator('.marker.Uranus')).toHaveCount(2);
  await expect(pair.locator('.marker.Neptune')).toHaveCount(2);
  await expect(pair.locator('.marker.Pluto')).toHaveCount(2);
  await expect(figures.first()).toContainText('Swati');
  const [a, b] = await figures
    .locator('svg')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
  expect(a.right).toBeLessThan(b.left);
  expect(a.top).toBeCloseTo(b.top);
  await option(page, 'Comparison division', 'D9 · Navamsha').tap();
  await expect(figures.first()).toContainText('Revati');
  await expect(figures.last()).toContainText('D9 · Navamsha');
  await pair.getByRole('button', { name: /Enlarge first D9 chart/ }).tap();
  const enlarged = page.getByRole('dialog');
  await expect(enlarged).toContainText('North example');
  await button(page, 'Show second chart').tap();
  await expect(enlarged).toContainText('South example');
  await fits(page);
  await button(page, 'Close').tap();
  await button(page, 'Hide details').tap();
  await expect(pair).not.toContainText(/North example|South example/);
  await expect(pair).toContainText('Second chart');
  await button(page, 'Tamil Porutham').tap();
  await expect(page.getByText(/Rajju ·/)).toBeVisible();
  await fits(page);
  await page.getByRole('link', { name: 'Home', exact: true }).tap();
  await expect(page.getByLabel('Birth date')).toHaveValue('2001-06-14');
  await expect(home(page)).not.toContainText(/North example|South example/);
  await page.getByRole('link', { name: 'Saved', exact: true }).tap();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
});

test('mix a saved chart and a new birth while keeping a choice after cancelling or entering an unknown time', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await enter(page, '1995-02-03', 'Library example');
  await choose(page, 'First');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: /Library example/ }).tap();
  await choose(page, 'Second');
  await dialog.getByLabel('Search saved charts').fill('Not in library');
  await expect(dialog.getByRole('status')).toBeVisible();
  await button(page, 'Enter birth').tap();
  await dialog.getByLabel('Birth date').fill('2000-01-01');
  await dialog.getByLabel('Time accuracy').selectOption('Unknown');
  await dialog.getByLabel('Birthplace').fill('New Delhi');
  await dialog.locator('.suggestions button').first().tap();
  await button(page, 'Use second chart').tap();
  await expect(dialog.getByRole('alert')).toContainText('Choose a single time');
  await button(page, 'Close').tap();
  await expect(home(page)).toContainText('Library example');
  await expect(button(page, 'Compare charts')).toBeDisabled();
  await enter(page, '2000-01-01', 'Entered example', 'Second');
  await button(page, 'Compare charts').tap();
  const pair = page.getByRole('region', { name: 'Side by side charts' });
  await expect(pair).toContainText('Library example');
  await expect(pair).toContainText('Entered example');
  await expect(pair.locator('figure').last()).toContainText('Swati');
  await option(page, 'Comparison division', 'D9 · Navamsha').tap();
  await expect(page.getByRole('region', { name: 'Chart connections' })).toContainText('Shared D9 Yogas');
  await button(page, 'Swap roles').tap();
  await button(page, 'Tamil Porutham').tap();
  await page.reload();
  await expect(pair).toContainText('Entered example');
  await expect(pair).toContainText('Library example');
  await expect(pair.locator('figure').last()).toContainText('Revati');
  await expect(button(page, 'Swap roles')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Tamil Porutham')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Hide details').tap();
  await expect(page.locator('main')).not.toContainText(/Entered example|Library example/);
  await fits(page);
});
test('redirect old comparison links and keep the other chart when a record is deleted', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('./#compare');
  await expect(home(page)).toBeFocused();
  await expect(home(page)).toContainText('first chart to compare');
  await enter(page, '1990-01-06', 'One');
  await enter(page, '1991-02-07', 'Two');
  for (const [slot, name] of [
    ['First', 'One'],
    ['Second', 'Two'],
  ] as const) {
    await choose(page, slot);
    await page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp(name) })
      .click();
  }
  await page.goto('./#compare');
  await expect(page).toHaveURL(/#charts\/pair$/);
  await button(page, 'Change pair').click();
  await expect(home(page)).toBeFocused();
  await page.goBack();
  await expect(button(page, 'Back to single chart')).toBeVisible();
  await page.goForward();
  await expect(home(page)).toBeVisible();
  await page.getByRole('link', { name: 'Saved', exact: true }).click();
  await button(page, 'Delete One').click();
  await button(page, 'Delete chart').click();
  await page.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(home(page)).toContainText('first chart was deleted');
  await expect(home(page)).toContainText('Two');
  await expect(button(page, 'Compare charts')).toBeDisabled();
  await fits(page);
});

test('review a full research pair before replacing either chart', async ({ page }) => {
  await page.getByRole('link', { name: 'Research' }).click();
  await option(page, 'Research source', 'Practice').click();
  for (const name of ['Practice A', 'Practice B', 'Practice C']) {
    await page.getByRole('article', { name }).getByRole('button', { name: 'Add to pair' }).click();
  }
  await button(page, 'Replace A · Practice A').click();
  await button(page, 'Review pair').click();
  await expect(home(page)).toContainText('Practice C');
  await expect(home(page)).toContainText('Practice B');
  await button(page, 'Compare charts').click();
  await button(page, 'Swap charts').click();
  await button(page, 'Change pair').click();
  await expect(home(page).getByRole('button', { name: /^First chart/ })).toContainText('Practice B');
});

test('overlay two divisions, swap the house origin and restore the pair', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await enter(page, '2000-01-01', 'North example', 'First');
  await enter(page, '1998-02-03', 'South example', 'Second');
  await button(page, 'Compare charts').click();
  await option(page, 'Comparison view', 'Overlay').click();
  await option(page, 'Chart B division', 'D9').click();
  await expect(page.getByRole('region', { name: 'Overlaid charts' })).toContainText('A · North example');
  const cells = page.getByRole('group', { name: 'Planets by sign' }).getByRole('button');
  await expect(cells).toHaveCount(12);
  await expect(page.getByRole('button', { name: /^Gem · 1 A Asc/ })).toBeVisible();
  await option(page, 'Overlay houses from', 'B Lagna').click();
  await expect(page.getByRole('button', { name: /· 1 .*B Asc/ })).toHaveAttribute('aria-pressed', 'true');
  await fits(page);
  await page.reload();
  await expect(option(page, 'Chart B division', 'D9')).toHaveAttribute('aria-pressed', 'true');
  await expect(option(page, 'Overlay houses from', 'B Lagna')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Hide details').click();
  await expect(page.getByRole('region', { name: 'Overlaid charts' })).not.toContainText(
    /North example|South example/,
  );
  await option(page, 'Comparison view', 'Side by side').click();
  await expect(page.getByRole('region', { name: 'Side by side charts' }).locator('figure')).toHaveCount(2);
});
