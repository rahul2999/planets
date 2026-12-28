import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';

test.beforeEach(start);

test('calculates a known chart, switches reference settings and shows the changelog', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30:00');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await expect(page.locator('.summary')).toContainText('Gemini');
  await expect(page.locator('.summary')).toContainText('Libra');
  await expect(page.locator('.summary')).toContainText('Swati');
  await button(page, 'Positions').click();
  await expect(page.locator('main')).toContainText('Sagittarius 16° 30');
  await page.locator('.settings summary').first().click();
  await page.getByLabel('Ayanamsa').selectOption('Raman');
  await expect(page.locator('main')).not.toContainText('Sagittarius 16° 30');
  await page.getByRole('link', { name: 'Changelog' }).click();
  await expect(page.getByRole('heading', { name: 'Changelog' })).toBeVisible();
  await fits(page);
});

test('shows analysis, Panchang and two different charts on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await button(page, 'Edit').click();
  await page.getByLabel('Birth date').fill('2000-01-16');
  await button(page, 'Calculate chart').click();
  await button(page, 'Analysis').click();
  await button(page, 'Go to Ashtakavarga').tap();
  await expect(page.getByRole('heading', { name: 'Ashtakavarga', exact: true })).toBeFocused();
  await button(page, 'Panchang').click();
  await expect(page.locator('main')).toContainText('Tithi');
  await page.getByRole('link', { name: 'Compare', exact: true }).click();
  await page.getByRole('button', { name: /^Second chart/ }).tap();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /New Delhi/ })
    .tap();
  const star = page.getByRole('row').filter({ hasText: 'Nakshatra' });
  await expect(star.locator('td').last()).toContainText('Swati');
  await expect(star.locator('td').first()).not.toContainText('Swati');
  await fits(page);
});

test('filters the local transit search, inspects an event and changes Karaka scheme', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Timing').click();
  await page.getByLabel('Explore date').fill('2024-04-01');
  await page.getByLabel('Search length').selectOption('90');
  await page.getByText(/Saturn cycles ·/).click();
  await expect(page.getByRole('region', { name: 'Saturn periods' })).toContainText('Sade Sati');
  await page.getByLabel('Mahadasha lord').selectOption('Mercury');
  await page.getByLabel('Event type').selectOption('Station');
  await page.getByLabel('Transiting planet').selectOption('Mercury');
  await page.getByRole('button', { name: /Mercury · Turns direct/ }).click();
  await expect(button(page, 'Back to search date')).toBeVisible();
  await expect(page.getByLabel('Explore date')).toHaveValue('2024-04-25');
  await fits(page);
  await button(page, 'Analysis').click();
  await button(page, '8 bodies').click();
  await expect(page.getByRole('region', { name: 'Karaka rankings' })).toContainText('Rahu');
  await fits(page);
});

test('all reading tools stay usable at narrow and desktop widths', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  for (const width of [320, 390, 768, 844, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await button(page, 'Charts').click();
    await expect(page.locator('#view-D1 .quick-positions')).toBeVisible();
    await expect(page.getByLabel('D1 chart style')).toHaveCount(0);
    expect(await page.getByRole('group', { name: 'D1 display options' }).isVisible()).toBe(true);
    await fits(page);
    for (const label of ['Positions', 'Timing', 'Panchang', 'Analysis', 'Profile']) {
      await button(page, label).click();
      await fits(page);
    }
  }
});

test('Panchang changes month and filters the seven-day finder', async ({ page }) => {
  await page.getByRole('button', { name: /View Panchang/ }).click();
  await page.getByLabel('Panchang date').fill('2024-01-31');
  await page.getByRole('dialog', { name: 'Panchang' }).getByRole('button', { name: 'Next month' }).click();
  await expect(page.getByLabel('Panchang date')).toHaveValue('2024-02-29');
  await page.getByLabel('Panchang date').fill('2024-04-08');
  await expect(page.getByText(/Amavasya · touches/)).toBeVisible();
  await expect(page.getByText('Nishita', { exact: true })).toBeVisible();
  await option(page, 'Hora lord', 'Sun').click();
  await option(page, 'Choghadiya', 'Any').click();
  const matching = page.getByRole('region', { name: 'Matching windows' });
  await expect(matching).toContainText('Sun');
  await expect(matching).not.toContainText('Venus');
});
test('search a personal Muhurta range and explain the filters on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 790 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Panchang').click();
  await page.getByLabel('Panchang date').fill('2024-02-22');
  await option(page, 'Search length', '30 days').tap();
  await expect(page.getByLabel('Last date')).toHaveValue('2024-03-22');
  await option(page, 'Activity', 'Travel').tap();
  await option(page, 'Personal filters', 'Both').tap();
  const results = page.getByRole('region', { name: 'Matching windows' });
  await expect(results).toContainText('Char');
  await expect(results).toContainText(/Tara .*\(match\).*Chandra .*\(match\)/);
  await fits(page);
  await page.getByLabel('Last date').fill('2024-02-01');
  await expect(results).toHaveCount(0);
  await expect(page.getByText(/Choose an end date/)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByLabel('Last date').fill('2024-03-15');
  await expect(results).toContainText('Char');
  await fits(page);
});
test('compare birth times without overwriting an uncertain birth', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Time accuracy').selectOption('Time range');
  await page.getByLabel('Start time', { exact: true }).fill('16:00');
  await page.getByLabel('End time', { exact: true }).fill('19:00');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await page.getByText('Birth Time Explorer', { exact: true }).tap();
  const a = page.getByRole('slider', { name: 'Candidate A time' }),
    b = page.getByRole('slider', { name: 'Candidate B time' });
  expect(Number(await b.inputValue()) - Number(await a.inputValue())).toBe(10800000);
  await option(page, 'Filter transitions', 'D9 Lagna').tap();
  await page.getByRole('region', { name: 'Birth time transitions' }).getByRole('button').first().tap();
  expect(Number(await b.inputValue()) - Number(await a.inputValue())).toBe(1000);
  await expect(page.locator('.birth-pair figure')).toHaveCount(2);
  await expect(option(page, 'Candidate division', 'D9')).toHaveAttribute('aria-pressed', 'true');
  await fits(page);
  await page.getByLabel('Event date', { exact: true }).fill('2020-01-01');
  await page.getByLabel('Event note', { exact: true }).fill('Study example');
  await button(page, 'Add event note').tap();
  await expect(page.getByRole('button', { name: /2020-01-01 · Study example/ })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 860 });
  await option(page, 'Candidate division', 'D10').click();
  await fits(page);
  await button(page, 'Hide details').click();
  await expect(page.getByText('Birth Time Explorer')).toHaveCount(0);
  await button(page, 'Show details').click();
  await expect(page.getByText(/16:00.*19:00/).first()).toBeVisible();
});
test.describe('transit crossings', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.getByLabel('Birth date').fill('2000-01-01');
    await page.getByLabel('Birth time').fill('17:30');
    await page.getByLabel('Birthplace').fill('New Delhi');
    await page.locator('.suggestions button').first().click();
    await button(page, 'Calculate chart').click();
    await button(page, 'Transits').click();
  });
  test('keeps the personal month and filters after inspecting an eclipse', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2024-04-01');
    await option(page, 'Transit search', 'Month').click();
    await option(page, 'Calendar events', 'Eclipse').click();
    await option(page, 'Gochar scores', 'Venus').click();
    const calendar = page.getByRole('group', { name: 'Personal calendar' });
    const selected = calendar.getByRole('button', { name: /2024-04-08 .*1 events/ });
    await selected.click();
    const event = page
      .getByRole('region', { name: 'Selected day events' })
      .getByRole('button', { name: /Solar eclipse/ });
    await fits(page);
    await event.click();
    await expect(date).toHaveValue('2024-04-08');
    await button(page, 'Back to search date').click();
    await expect(event).toBeFocused();
    await expect(selected).toHaveAttribute('aria-pressed', 'true');
    await expect(option(page, 'Gochar scores', 'Venus')).toHaveAttribute('aria-pressed', 'true');
    await expect(option(page, 'Calendar events', 'Eclipse')).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Later month').click();
    await expect(calendar.getByRole('button')).toHaveCount(31);
    await page.setViewportSize({ width: 1280, height: 860 });
    await fits(page);
  });
  test('distinguishes a Yogatara contact from a star boundary', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2025-01-01');
    await page.getByLabel('Transit time').fill('00:00:00');
    await option(page, 'Transit search', 'Yogatara').click();
    await page.getByLabel('Transiting planet').selectOption('Moon');
    const list = page.getByRole('region', { name: 'Transit crossings' });
    const star = page.getByLabel('Yogatara reference');
    await expect(star.locator('option')).toHaveCount(27);
    await expect(list).toContainText('Moon · Chitra · Alpha Vir (HIP 65474)');
    await fits(page);
    await list.getByRole('button').first().click();
    await expect(date).toHaveValue('2025-01-20');
    await button(page, 'Back to search date').click();
    await star.selectOption('24');
    await expect(list).toContainText('Purva Bhadrapada · Alpha Peg (HIP 113963)');
    await page.setViewportSize({ width: 1280, height: 850 });
    await fits(page);
  });
  test('finds moving exchanges by either planet and opens the beginning and end', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2025-01-01');
    await page.getByLabel('Transit time').fill('00:00:00');
    await option(page, 'Transit search', 'Sky Yogas').click();
    await option(page, 'Moving Yoga', 'Parivartana').click();
    await page.getByLabel('Transiting planet').selectOption('Mars');
    const list = page.getByRole('region', { name: 'Transit crossings' });
    await expect(list).toContainText('Moon + Mars · Parivartana · Aries / Cancer');
    await fits(page);
    await list.getByRole('button', { name: /Forms/ }).first().click();
    await expect(date).toHaveValue('2025-01-07');
    await button(page, 'Back to search date').click();
    await page.getByLabel('Transiting planet').selectOption('Moon');
    await list.getByRole('button', { name: /Ends/ }).first().click();
    await expect(date).toHaveValue('2025-01-09');
    await button(page, 'Back to search date').click();
    await option(page, 'Moving Yoga', 'Gaja Kesari').click();
    await expect(list).toContainText('Moon + Jupiter');
    await page.setViewportSize({ width: 1280, height: 850 });
    await fits(page);
  });
  test('distinguishes an exaltation visit from the exact peak', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2024-04-01');
    await page.getByLabel('Transit time').fill('00:00:00');
    await option(page, 'Transit search', 'Conditions').click();
    await page.getByLabel('Transiting planet').selectOption('Sun');
    await option(page, 'Planetary condition', 'Exaltation').click();
    const list = page.getByRole('region', { name: 'Transit crossings' });
    await expect(list).toContainText('Sun · Exaltation · Aries');
    await expect(list).toContainText('Still active at end');
    await fits(page);
    await list.getByRole('button', { name: /Exaltation degree/ }).click();
    await expect(date).toHaveValue('2024-04-23');
    await button(page, 'Back to search date').click();
    await option(page, 'Planetary condition', 'Combustion').click();
    await expect(page.getByText(/No results. Try another planet/)).toBeVisible();
    await page.getByLabel('Transiting planet').selectOption('Mercury');
    await expect(list).toContainText('Mercury · Combustion');
    await page.setViewportSize({ width: 1280, height: 850 });
    await fits(page);
  });
  test('inspects both ends of a Gandanta visit and a Bhrigu Bindu contact', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2024-04-10');
    await option(page, 'Transit search', 'Sensitive').click();
    await page.getByLabel('Transiting planet').selectOption('Sun');
    await option(page, 'Sensitive point', 'Gandanta').click();
    const list = page.getByRole('region', { name: 'Transit crossings' });
    await expect(list).toContainText('Sun · Gandanta');
    await fits(page);
    await list.getByRole('button', { name: /Enters/ }).click();
    await expect(date).toHaveValue('2024-04-12');
    await button(page, 'Back to search date').click();
    await list.getByRole('button', { name: /Leaves/ }).click();
    await expect(date).toHaveValue('2024-04-14');
    await button(page, 'Back to search date').click();
    await page.getByLabel('Transiting planet').selectOption('Moon');
    await option(page, 'Sensitive point', 'Bhrigu Bindu').click();
    await expect(list).toContainText('Moon · Bhrigu Bindu');
    await page.setViewportSize({ width: 1280, height: 850 });
    await fits(page);
  });
  test('finds repeated Padas and inspects the same local instant', async ({ page }) => {
    const date = page.getByLabel('Explore date');
    await date.fill('2025-03-01');
    await page.getByLabel('Transit time').fill('00:00:00');
    await option(page, 'Transit search', 'Padas').click();
    await page.getByLabel('Search length').selectOption('90');
    await page.getByLabel('Transiting planet').selectOption('Mercury');
    await page.getByLabel('Entering Nakshatra').selectOption('Uttara Bhadrapada');
    await option(page, 'Entering Pada', '3').click();
    const list = page.getByRole('region', { name: 'Transit crossings' });
    await expect(list.getByRole('button')).toHaveCount(3);
    const backwards = list.getByRole('button', { name: /4 → 3 · Retrograde/ });
    await expect(backwards).toContainText('20 Mar 2025');
    const time = (await backwards.locator('small').innerText()).match(/\d\d:\d\d:\d\d/)?.[0];
    await fits(page);
    await backwards.click();
    await expect(date).toHaveValue('2025-03-20');
    expect(await page.getByLabel('Transit time').inputValue()).toBe(time);
    await button(page, 'Back to search date').click();
    await expect(date).toHaveValue('2025-03-01');
    await page.setViewportSize({ width: 1280, height: 860 });
    await fits(page);
  });
});
