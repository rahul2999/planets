import AxeBuilder from '@axe-core/playwright';
import { photoFixture } from './photoFixture';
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
test('inspect either side of a major change from the transit clock', async ({ page }) => {
  await button(page, 'Transits').click();
  await page.getByLabel('Explore date').fill('2025-03-01');
  await page.getByText('Period changes · Mahadasha and Antardasha').click();
  await option(page, 'Junction type', 'Major changes').click();
  await expect(page.getByText(/Both periods change/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Lords and birth stars' }).getByRole('row')).toHaveCount(3);
  await expect(page.getByRole('region', { name: 'Transits at the junction' }).getByRole('row')).toHaveCount(
    10,
  );
  await option(page, 'Junction side', 'Before').click();
  await button(page, 'Open this transit chart').click();
  const before = await page.getByLabel('Transit time').inputValue();
  await option(page, 'Junction side', 'After').click();
  await button(page, 'Open this transit chart').click();
  expect(await page.getByLabel('Transit time').inputValue()).not.toBe(before);
  await button(page, 'Back to search date').click();
  await expect(page.getByLabel('Explore date')).toHaveValue('2025-03-01');
  await fits(page);
});
test('annual Mudda matches the progressed Moon and stays specific to solar years', async ({ page }) => {
  await button(page, 'Explore').click();
  await option(page, 'Advanced tool', 'Events').click();
  await page.getByLabel('Search date', { exact: true }).fill('2025-03-01');
  await page.getByText(/Mudda Dasha ·/).click();
  const table = page.getByRole('region', { name: 'Mudda periods' });
  await expect(page.getByText(/25 completed years/)).toBeVisible();
  await page.getByText(/Compressed Vimshottari/).click();
  await option(page, 'Starting point', 'Progressed Moon').click();
  const times = (label: string) =>
    page.getByRole('region', { name: label }).locator('tbody tr').allTextContents();
  await expect(table).toBeVisible();
  expect(await times('Mudda periods')).toEqual(await times('One cycle'));
  await fits(page);
  await option(page, 'Compress cycle to', 'Days').click();
  await expect(table).toHaveCount(0);
});
test('read a single transit from three origins with shared contributions', async ({ page }) => {
  await button(page, 'Transits').click();
  await page.getByLabel('Explore date').fill('2025-03-01');
  await page.getByText('Ashtakavarga · three references').click();
  const panel = page.getByRole('region', { name: /contributions and reductions/ });
  await expect(panel.getByRole('row')).toHaveCount(8);
  const snapshot = await panel.innerText();
  await page.getByRole('button', { name: /Moon · Libra → H/ }).click();
  await expect(page.getByLabel('Count houses from')).toHaveValue('1');
  await page.getByRole('button', { name: /Mahadasha · .* → H/ }).click();
  expect(await panel.innerText()).toBe(snapshot);
  await option(page, 'Ashtakavarga transit', 'Rahu').click();
  await expect(page.getByText(/Nodes have no separate BAV/)).toBeVisible();
  await fits(page);
});
test('confirm photo zone, reopen an event across reload and edit to an approximate entry', async ({
  page,
}) => {
  await button(page, 'Transits').click();
  const journal = page.getByText(/Private timeline notes/);
  await journal.click();
  await page.getByText('Place, time zone or photo').click();
  await page.getByLabel('Event place').fill('New York');
  await page.locator('.suggestions button').first().click();
  const file = page.getByLabel('Read JPEG time locally');
  await file.setInputFiles({
    name: 'synthetic.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(photoFixture()),
  });
  await expect(file).toHaveValue('');
  await page.getByLabel('Note for 2024-11-03').fill('Test event');
  await button(page, 'Second · UTC−05:00').click();
  await expect(button(page, 'Add dated note')).toBeDisabled();
  await button(page, 'Confirm photo time zone · America/New_York').click();
  await button(page, 'Add dated note').click();
  await fits(page);
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await page.reload();
  await expect(button(page, 'Timing')).toHaveAttribute('aria-pressed', 'true');
  await journal.click();
  await button(page, '2024-11-03 · 01:30:00').click();
  const read = page.getByRole('region', { name: 'Event reading' });
  await expect(read).toContainText('UTC−05:00');
  await expect(read).toContainText('New York');
  await expect(read).toContainText('Natal Mahadasha');
  await read.getByText(/Event Yoga matches/).click();
  await expect(read.getByText(/Event D1 · .* matches/)).toBeVisible();
  await fits(page);
  await button(page, 'Edit note').click();
  await page.getByLabel('Event time (optional)').fill('');
  await button(page, 'Update note').click();
  await button(page, '2024-11-03 · Approximate noon').click();
  await expect(read).toContainText('Approximate · noon');
  await fits(page);
});
test('search saved placements, change Karaka scheme and compare fictional charts without saving', async ({
  page,
}) => {
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  const saved = page.getByRole('link', { name: 'Saved', exact: true });
  await saved.click();
  await button(page, 'Research charts').click();
  const search = page.locator('.research');
  await option(page, 'Research planet', 'Moon').click();
  await search.getByRole('combobox', { name: 'Nakshatra' }).selectOption('Swati');
  await expect(search).toContainText('1 of 1 chart · 1 placement');
  await option(page, 'Research division', 'D9').click();
  await expect(search).toContainText('0 of 1 chart');
  await search.getByRole('combobox', { name: 'Nakshatra' }).selectOption('Revati');
  await expect(search.getByRole('article')).toContainText('Revati');
  await fits(page);
  await option(page, 'Research source', 'Practice').click();
  await button(page, 'Reset filters').click();
  await option(page, 'Karaka scheme', '8 bodies').click();
  await option(page, 'Jaimini Karaka', 'Pitri · PiK').click();
  await expect(search).toContainText('3 of 3 charts · 3 placements · 8 Karakas');
  await option(page, 'Research Pada', '1').click();
  await option(page, 'Research Pada', 'Any').click();
  await option(page, 'Research division', 'D9').click();
  await fits(page);
  const check = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect.soft(violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])).toEqual([]);
  };
  await check();
  for (const name of ['Practice A', 'Practice B']) {
    await search.getByRole('article', { name }).getByRole('button', { name: 'Add to pair' }).click();
  }
  await button(page, 'Review pair').click();
  await button(page, 'Compare charts').click();
  await expect(option(page, 'Chart A division', 'D9')).toHaveAttribute('aria-pressed', 'true');
  await expect(option(page, 'Chart B division', 'D9')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Overlaid charts' })).toContainText('Practice B');
  await fits(page);
  await check();
  await saved.click();
  await expect(page.locator('.saved-row')).toHaveCount(1);
  await button(page, 'Research charts').click();
  await option(page, 'Karaka scheme', '8 bodies').click();
  await page.getByRole('button', { name: /New Delhi.* · Open/ }).click();
  await button(page, 'Analysis').click();
  await expect(option(page, 'Karaka scheme', '8 bodies')).toHaveAttribute('aria-pressed', 'true');
});
