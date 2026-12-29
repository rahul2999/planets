import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { button, option, fits, start } from './setup';
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await start({ page });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Panchang').click();
  await page.getByLabel('Panchang date').fill('2025-06-09');
});
test('filter the sunrise timeline and find the selected time', async ({ page }) => {
  await page.getByText('Daily timeline', { exact: true }).click();
  const panel = page.getByRole('region', { name: 'Sunrise timeline' });
  await expect(panel).toContainText('Gemini Lagna');
  await option(page, 'Timeline Hora', 'Moon').click();
  await expect(panel).not.toContainText('Sun Hora');
  await button(page, 'Jump to active interval').click();
  await expect(panel.locator('[aria-current=time]')).toContainText('Abhijit');
  await fits(page);
});
test('regional schedules explain the filter and keep matching portions', async ({ page }) => {
  await page.getByText('Gowri and Panchaka Rahita').click();
  const list = page.getByRole('region', { name: 'Regional periods' });
  await expect(list).toContainText('Amirdha');
  await option(page, 'Regional schedule', 'Panchaka Rahita').click();
  await expect(list).toContainText('Chora');
  await option(page, 'Choghadiya', 'Any').click();
  await option(page, 'Regional filter', 'Both').click();
  await expect(page.getByRole('region', { name: 'Matching windows' })).toContainText('Rahita');
  await fits(page);
});
test('explain the natal bird, add activity changes and distinguish Vela clocks', async ({ page }) => {
  await page.getByText('Daily timeline', { exact: true }).click();
  await option(page, 'Daily cycles', 'Pancha Pakshi').click();
  await expect(page.getByText(/Birth bird · Crow from Swati/)).toBeVisible();
  const cycles = page.getByRole('region', { name: 'Cycle periods' });
  await expect(cycles.locator('div')).toHaveCount(10);
  await option(page, 'Bird', 'Vulture').click();
  await expect(cycles).toContainText('Vulture');
  await page
    .getByRole('radiogroup', { name: 'Add cycle to timeline' })
    .getByRole('radio', { name: 'On' })
    .check();
  const panel = page.getByRole('region', { name: 'Sunrise timeline' });
  await expect(panel).toContainText('Vulture');
  await option(page, 'Daily cycles', 'Bhuta').click();
  await expect(panel).toContainText('Water · Aroha');
  await option(page, 'Daily cycles', 'Dina Vela').click();
  await expect(panel).toContainText('Dina Vela · Sattva');
  await expect(page.getByText(/Chandra Vela is separate/)).toBeVisible();
  await fits(page);
});
test('inspect a deity and jump to a date ruled by a lunar node', async ({ page }) => {
  await page.getByText('Tithi and planet dates').click();
  await expect(page.getByText(/Dina Nakshatra/)).toBeVisible();
  await option(page, 'Find dates by planet', 'Rahu').click();
  const first = page.getByRole('region', { name: 'Planet dates' }).getByRole('button').first();
  await expect(first).toContainText(/Ardra|Swati|Shatabhisha/);
  const date = await first.locator('strong').innerText();
  await first.click();
  await expect(page.getByLabel('Panchang date')).toHaveValue(date);
  await fits(page);
});
test('open a lunar transition and print selected dates across months', async ({ page }) => {
  const date = page.getByLabel('Panchang date');
  await date.fill('2024-04-01');
  await page.getByText('Lunar calendar', { exact: true }).click();
  const grid = page.getByRole('group', { name: 'Lunar dates' });
  await expect(grid.getByRole('button')).toHaveCount(30);
  await page
    .getByRole('region', { name: 'Lunar transitions' })
    .getByRole('button', { name: /New Moon/ })
    .click();
  await expect(date).toHaveValue('2024-04-08');
  await button(page, 'Add to year').click();
  await date.fill('2024-05-01');
  await button(page, 'Add to year').click();
  await fits(page);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => {
    window.print = () => {
      // biome-ignore lint/performance/useDomNodeTextContent: Only text visible in print media belongs in this assertion.
      document.body.dataset.print = document.body.innerText;
    };
  });
  await button(page, 'Print 2024 · 2 selected').click();
  const paper = await page.locator('body').getAttribute('data-print');
  expect(paper).toContain('2024-04-08');
  expect(paper).toContain('2024-05-01');
  expect(paper).not.toContain('New Delhi');
});
test('open a saved Pravesha chart and download birthdays without identifying text', async ({ page }) => {
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.getByRole('link', { name: 'Saved', exact: true }).click();
  await page.getByText('Vedic birthdays', { exact: true }).click();
  const list = page.getByRole('region', { name: 'Vedic birthday dates' });
  await expect(list).toContainText('Tithi Pravesha');
  await expect(list).toContainText('Nakshatra Pravesha');
  await option(page, 'Birthday method', 'Tithi Pravesha').click();
  await expect(list).not.toContainText('Nakshatra Pravesha');
  await list.getByRole('button').first().click();
  await expect(page.getByRole('dialog', { name: 'Tithi Pravesha' })).toContainText('Lagna');
  await fits(page);
  await button(page, 'Close').click();
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export birthdays/ }).click();
  const file = await readFile(await (await dl).path(), 'utf8');
  expect(file).toContain('SUMMARY:Chart 1 · Tithi Pravesha');
  expect(file).not.toMatch(/Delhi|20000101|Nakshatra/);
  await fits(page);
});
test('expanded Panchang schedules remain accessible on phones', async ({ page }) => {
  for (const title of [
    'Daily timeline',
    'Tithi and planet dates',
    'Lunar calendar',
    'Gowri and Panchaka Rahita',
  ])
    await page.getByText(title, { exact: true }).click();
  await option(page, 'Daily cycles', 'Pancha Pakshi').click();
  await expect(page.getByRole('region', { name: 'Cycle periods' })).toBeVisible();
  await fits(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([]);
});

test('follow Monday Kala rulers from sunrise into the night', async ({ page }) => {
  await expect(page.locator('dt').filter({ hasText: 'Kala Chakra' }).locator('..')).toContainText(/% left/);
  await page.getByText('Daily timeline', { exact: true }).click();
  await option(page, 'Daily cycles', 'Kala Chakra').click();
  const list = page.getByRole('region', { name: 'Cycle periods' });
  await expect(list.locator('strong')).toHaveCount(16);
  await expect(list.locator('strong').first()).toHaveText('Moon Kala');
  await expect(list.locator('strong').nth(8)).toHaveText('Jupiter Kala');
  await expect(list.locator('[aria-current=time]')).toHaveCount(1);
  await fits(page);
});
