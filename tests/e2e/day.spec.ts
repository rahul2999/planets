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
