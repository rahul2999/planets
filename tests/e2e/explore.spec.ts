import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';
test.beforeEach(start);
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Explore').click();
});

test('long tool rows support swiping, scroll buttons and keyboard navigation', async ({ page }) => {
  const first = option(page, 'Advanced tool', 'Divisions');
  const last = option(page, 'Advanced tool', 'KP & Prasna');
  const left = button(page, 'Scroll Advanced tool left');
  await expect(left).toBeDisabled();
  await button(page, 'Scroll Advanced tool right').click();
  await expect(left).toBeEnabled();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await left.click();
  await expect(left).toBeDisabled();
  await first.press('End');
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 0.95 });
  await last.press('Enter');
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await last.press('Home');
  await expect(first).toBeFocused();
  await first.press('ArrowRight');
  const report = option(page, 'Advanced tool', 'Detailed report');
  await expect(report).toBeFocused();
  await report.press('ArrowRight');
  await expect(option(page, 'Advanced tool', 'Strengths')).toBeFocused();
  await fits(page);
});

test('subdivide, change Hora and inspect a custom chart', async ({ page }) => {
  await page.getByLabel('First division').selectOption('D2');
  await option(page, 'Division method', 'Kashinatha').click();
  await option(page, 'Calculation', 'Subdivide').click();
  await page.getByLabel('Then divide by').selectOption('D144');
  await expect(page.getByRole('heading', { name: /D2 × D144/ })).toBeVisible();
  await fits(page);
  await option(page, 'Calculation', 'Custom D-N').click();
  await page.getByLabel('Division number').fill('301');
  await expect(page.getByText(/Enter a whole number/)).toBeVisible();
  await page.getByLabel('Division number').fill('300');
  await page.getByLabel('Count from').selectOption('Natal');
  await page.getByLabel('Starting offsets').selectOption('Odd/even · 1/11');
  await option(page, 'Study this division', 'Arudhas').click();
  await expect(page.getByRole('region', { name: 'Arudha Padas' }).getByRole('row')).toHaveCount(13);
  await expect(page.getByRole('region', { name: 'Planet projections' }).getByRole('row')).toHaveCount(10);
  await option(page, 'Arudha rulers', 'Extended').click();
  await option(page, 'Ruler positions', 'Natal').click();
  await expect(option(page, 'Arudha rulers', 'Extended')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Planet projections' })).toContainText('Rahu');
  await fits(page);
  await option(page, 'Study this division', 'Ashtakavarga').click();
  await expect(page.getByRole('region', { name: 'Ashtakavarga scores' })).toBeVisible();
  await fits(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await option(page, 'Study this division', 'Yogas and Doshas').click();
  await expect(page.getByRole('heading', { name: 'Yogas and Doshas' })).toBeVisible();
  await fits(page);
});

test('KP subs, quadrant settings and numbered Prasna', async ({ page }) => {
  await option(page, 'Advanced tool', 'KP & Prasna').click();
  await option(page, 'Nadyamsa names', 'Both').click();
  await expect(page.getByRole('region', { name: 'Nadi numbers' })).toContainText('·');
  await page.locator('.settings summary').first().click();
  await page.getByLabel('House system').selectOption('Placidus');
  await page.getByLabel('Ayanamsa').selectOption('KP');
  await page.locator('.settings summary').first().click();
  await page.getByLabel('Match level').selectOption('Sub 5');
  await expect(page.getByRole('region', { name: 'Stars and five sub-levels' }).getByRole('row')).toHaveCount(
    23,
  );
  await page.getByLabel('Question number').fill('250');
  await expect(page.getByText(/Choose a whole number/)).toBeVisible();
  await option(page, 'Number system', '1800').click();
  await page.getByLabel('Question number').fill('1800');
  await expect(page.getByRole('region', { name: 'Prasna divisions' }).getByRole('row')).toHaveCount(17);
  await fits(page);
});

test('change observation settings and calculate monthly tables locally', async ({ page }) => {
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await page.locator('.settings summary').first().click();
  await page.getByRole('combobox', { name: 'Ayanamsa', exact: true }).selectOption('Deva-datta');
  await expect(page.getByText(/subtract 22′37″/)).toBeVisible();
  await page.getByRole('combobox', { name: 'Ayanamsa', exact: true }).selectOption('Deva-datta (approx.)');
  await expect(page.getByText(/Legacy J2000 value/)).toBeVisible();
  await page.getByRole('combobox', { name: 'Ayanamsa', exact: true }).selectOption('Lahiri');
  await page.getByLabel('Viewpoint').selectOption('Topocentric');
  await page.getByLabel('Solar horizon').selectOption('True center');
  await page.locator('.settings summary').first().click();
  await expect(page.getByRole('region', { name: 'At chart time' }).getByRole('row')).toHaveCount(11);
  await page.getByLabel('Calendar month').fill('2024-02');
  await expect(page.getByRole('region', { name: /Panchang · 2024-02/ }).getByRole('row')).toHaveCount(30);
  await option(page, 'Monthly view', 'Exact transits').click();
  await page.getByLabel('Filter rows').fill('H8');
  await expect(page.getByRole('region', { name: 'Exact transits' })).toContainText('210°');
  await fits(page);
});

test('find a solar return, switch the D9 event view and cast a Dasha entry', async ({ page }) => {
  await option(page, 'Advanced tool', 'Events').click();
  await page.getByLabel('Search date').fill('2024-03-10');
  await page.getByLabel('Return interval').selectOption('5 hours');
  await page.getByRole('button', { name: /Next ·/ }).click();
  await option(page, 'Event division', 'D9 · Navamsha').click();
  await expect(page.getByRole('region', { name: 'Event positions' })).toContainText('Event D9');
  await page.getByText(/Compressed Vimshottari/).click();
  const cycle = page.getByRole('region', { name: 'One cycle' });
  await expect(cycle).toBeVisible();
  expect(await cycle.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const startButton = cycle.locator('td button').first();
  await startButton.click();
  const heading = page.getByRole('heading', { name: /Entry chart · / });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await button(page, 'Back to periods').click();
  await expect(startButton).toBeFocused();
  await expect(startButton).toBeInViewport();
  await fits(page);
  await button(page, 'Timing').click();
  await page.locator('.periods button').first().click();
  await button(page, 'Period start chart').click();
  await expect(page.getByRole('region', { name: 'Event positions' })).toBeVisible();
  await fits(page);
});
test('inspect moving points and compare clocks', async ({ page }) => {
  await option(page, 'Advanced tool', 'Special points').click();
  await page.getByLabel('Day begins').selectOption('06:00 mean solar');
  const vyati = page.getByRole('row', { name: /^Vyatipata / });
  const first = await vyati.innerText();
  await option(page, 'Vyatipata method', 'Add 53°20′').click();
  await expect(vyati).not.toHaveText(first);
  await option(page, 'Vyatipata method', 'Reflection').click();
  expect(await vyati.innerText()).toBe(first);
  await page.getByText('Time portion settings').click();
  await page.getByLabel('Gulika portion').selectOption('Eighth');
  await expect(page.getByRole('region', { name: 'Special longitudes' })).toContainText('Trisphuta');
  await page.getByLabel('Tara origin').selectOption('Lagna');
  await expect(page.getByRole('region', { name: 'Special Taras' })).toContainText('Samudayika');
  await fits(page);
});

test('find running periods and scale a term', async ({ page }) => {
  await option(page, 'Advanced tool', 'Dashas').click();
  await option(page, 'Dasha system', 'Yogini').click();
  await page.getByLabel('Starting star from').selectOption('Gulika');
  await page.getByLabel('Event date').fill('2000-01-02');
  await page.getByLabel('Year measure').selectOption('360 Tithis');
  const path = page.getByRole('region', { name: 'Periods at event' });
  await expect(path).toContainText('Deha');
  await expect(path.locator('.period-bar')).toHaveCount(6);
  await path.getByRole('button', { name: /Antardasha/ }).click();
  await expect(option(page, 'Inspect period', 'Antardasha')).toHaveAttribute('aria-pressed', 'true');
  expect(await path.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByLabel('Cycle length').selectOption('Days');
  await page.getByLabel('Term length').fill('365');
  await option(page, 'Inspect period', 'Antardasha').click();
  await page.getByText(/Period entry chart/).click();
  await expect(page.getByRole('region', { name: 'Event positions' })).toBeVisible();
  await fits(page);
});
test('compare a natal and transit division and find changes on both sides', async ({ page }) => {
  await page.getByText(/Time to change sign/).click();
  await expect(page.getByRole('region', { name: 'Sign boundaries' }).getByRole('row')).toHaveCount(11);
  await fits(page);
  await option(page, 'Advanced tool', 'Gochar').click();
  await page.getByLabel('Transit day').fill('2024-02-01');
  await page.getByLabel('Birth division').selectOption('D9');
  await page.getByLabel('Transit division').selectOption('D10');
  await option(page, 'Calendar measure', 'Kakshya').click();
  await page.getByRole('button', { name: /2024-02-29 · Kakshya/ }).click();
  await expect(page.getByLabel('Transit day')).toHaveValue('2024-02-29');
  await expect(page.getByRole('region', { name: 'Transit scores' })).toContainText('Murthi');
  await fits(page);
});

test('compare strengths and highlight relationships in a divisional chart', async ({ page }) => {
  await option(page, 'Advanced tool', 'Strengths').click();
  await page.getByLabel('Study division').selectOption('D9');
  await page.getByLabel('Study planet').selectOption('Saturn');
  await option(page, 'Highlight', 'Relationships').click();
  await expect(page.locator('.study-grid .friend,.study-grid .enemy,.study-grid .neutral')).toHaveCount(6);
  await option(page, 'Inspect weights', 'Shad').click();
  await expect(page.getByRole('region', { name: /Saturn · Shad/ }).getByRole('row')).toHaveCount(7);
  await expect(page.getByRole('region', { name: 'Amsa rulers' }).getByRole('row')).toHaveCount(17);
  await fits(page);
});

test('find a natal Saham and compare annual period starts', async ({ page }) => {
  await option(page, 'Advanced tool', 'Special points').click();
  await page.getByText(/Tajaka Sahams/).click();
  await expect(page.getByRole('region', { name: '36 Sahams' }).getByRole('row')).toHaveCount(37);
  await option(page, 'Advanced tool', 'Events').click();
  await option(page, 'Find event', 'Target longitude').click();
  await page.getByLabel('Moving body').selectOption('Moon');
  await page.getByLabel('Natal point or sign start').selectOption('Vivaha Saham');
  await page.getByLabel('Extra arcminutes').fill('-30');
  await expect(page.getByText(/Vivaha · /)).toBeVisible();
  await page.getByRole('button', { name: /Next ·/ }).click();
  await expect(page.getByText(/Interval ends/)).toBeVisible();
  await page.getByText(/Compressed Vimshottari/).click();
  await option(page, 'Starting point', 'Progressed Lagna').click();
  await page.getByLabel('Progression years').fill('7');
  await expect(page.getByText(/Seed ·/)).toBeVisible();
  await page.getByText('Patyayini Dasha').click();
  await button(page, 'Inside Lagna').click();
  await expect(page.getByRole('heading', { name: 'Lagna › Antardasha' })).toBeVisible();
  await fits(page);
});

test('change Narayana strengths and examine a Kalachakra period', async ({ page }) => {
  await option(page, 'Advanced tool', 'Rasi Dashas').click();
  await page.getByLabel('Event date').fill('2001-03-01');
  await page.getByLabel('Period division').selectOption('D10');
  await page.getByText('Inspect or change strengths').click();
  await page.getByLabel('D10 Scorpio lord').selectOption('Ketu');
  await option(page, 'Progression rule', 'Saturn').click();
  await option(page, 'Sign priority', 'Aries').click();
  await option(page, 'Planet priority', 'Rahu').click();
  await expect(option(page, 'Sign priority', '1 · Aries')).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('First sign').selectOption('Leo');
  await expect(page.getByText(/Starts in Leo/)).toBeVisible();
  await option(page, 'Sign system', 'Kalachakra').click();
  await expect(page.getByRole('region', { name: 'Running signs' })).toContainText('Deha');
  await option(page, 'Inspect sign period', 'Antardasha').click();
  await page.getByText(/Sign entry ·/).click();
  await expect(page.getByRole('region', { name: 'Event positions' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Major sign periods' }).getByRole('row')).toHaveCount(10);
  await fits(page);
});

test('compare the eight Chakra views on a small screen', async ({ page }) => {
  await option(page, 'Advanced tool', 'Chakras').click();
  await expect(page.getByRole('region', { name: 'Three references' })).toBeVisible();
  for (const name of ['Kota', 'Kalachakra', 'Surya Kalanala', 'Chandra Kalanala', 'Shoola']) {
    await option(page, 'Chakra', name).click();
    await page.getByLabel('Starting star').selectOption('Abhijit');
    await expect(page.getByRole('region', { name: 'Star placements' }).getByRole('row').nth(1)).toContainText(
      'Abhijit',
    );
    await fits(page);
  }
  await option(page, 'Chakra', 'Sarvatobhadra').click();
  await expect(page.locator('svg.chakra rect')).toHaveCount(81);
  await option(page, 'Chakra', 'Tripataki').click();
  await page.getByLabel('Year of life').fill('41');
  await expect(
    page.getByRole('region', { name: 'Annual progressions' }).getByRole('row').filter({ hasText: 'Ketu' }),
  ).toContainText('-4');
  await expect(page.locator('svg.chakra line.marked')).toHaveCount(3);
  await fits(page);
  await page.getByLabel('Year of life').fill('201');
  await expect(page.getByText(/Use a whole year/)).toBeVisible();
});

test('set a first house by sign or chart tap and return to the natal view', async ({ page }) => {
  await button(page, 'Charts').click();
  const d1 = page.locator('#view-D1'),
    d9 = page.locator('#view-D9');
  const select = page.getByLabel('D1 first house or Rashi');
  const original = await d1.locator('button.Sun').innerText();
  const other = await d9.locator('button.Sun').innerText();
  await expect(select).toHaveValue('2');
  const asc = d1.locator('.asc-marker');
  await expect(asc).toHaveText('Asc · 3');
  await select.selectOption({ label: 'H7 · Sagittarius' });
  await expect(asc).toHaveText('Asc · 3');
  await expect(d1.locator('.sign-tag').first()).toHaveText('H1 · 9');
  await expect(d1.locator('.sign-tag').nth(6)).toHaveText('Asc · 3');
  await expect(d1.locator('button.Sun')).toContainText('Sagittarius');
  await expect(d1.locator('button.Sun > span').last()).toContainText('1');
  await expect(d9.locator('button.Sun')).toHaveText(other, { useInnerText: true });
  await button(page, 'Timing').click();
  await button(page, 'Charts').click();
  await expect(select).toHaveValue('8');
  await expect(asc).toHaveText('Asc · 3');
  await button(page, 'Reset D1 first house').click();
  await expect(d1.locator('button.Sun')).toHaveText(original, { useInnerText: true });
  for (const style of ['North Indian', 'South Indian', 'South Indian · Irregular', 'East Indian', 'Wheel']) {
    await option(page, 'D1 display options', style).click();
    await expect(d1.locator('.house-hit')).toHaveCount(12);
    const target = d1.locator('.house-hit[data-sign="4"]');
    await target.evaluate((el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await expect(select).toHaveValue('4');
    const wheel = style === 'Wheel';
    const north = style === 'North Indian';
    await expect(asc).toHaveText(wheel ? 'Asc 11' : north ? 'Asc · 3' : 'Asc · Gem');
    await expect(d1.locator('.reference-note')).toContainText('Ascendant · Gemini (H11)');
    await expect(d1.locator('.sign-tag, .number').filter({ hasText: /^H1/ })).toHaveText(
      wheel ? 'H1' : north ? 'H1 · 5' : 'H1 · Leo',
    );
    await button(page, 'Reset D1 first house').click();
    await expect(asc).toHaveText(wheel ? 'Asc 1' : north ? 'Asc · 3' : 'Asc · Gem');
    await expect(d1.locator('.sign-tag, .number').filter({ hasText: /^H1/ })).toHaveCount(0);
    await fits(page);
  }
  await option(page, 'D1 display options', 'South Indian').click();
  await d1.locator('.house-hit[data-sign="4"]').tap();
  await expect(select).toHaveValue('4');
  await option(page, 'D1 display options', 'Table').click();
  await expect(d1.locator('.reference-note')).toHaveText('H1 · Leo · Ascendant · Gemini (H11)');
  await expect(page.locator('.summary')).toContainText('Gemini');
  await fits(page);
});

test('compare degree traditions and inspect ten-degree sectors on a phone', async ({ page }) => {
  await option(page, 'Advanced tool', 'Special degrees').click();
  await page.getByLabel('Moon table').selectOption('Saravali');
  await page.getByLabel('Mrityu Bhaga degree').selectOption('Middle');
  await expect(page.getByRole('region', { name: 'Mrityu Bhaga' })).toContainText('.5°');
  await expect(page.getByRole('region', { name: 'Drekkana by placement' }).getByRole('row')).toHaveCount(11);
  await fits(page);
});

test('track visits through a planetary or sign period and switch the reference on a phone', async ({
  page,
}) => {
  for (const tool of ['Dashas', 'Rasi Dashas']) {
    await option(page, 'Advanced tool', tool).click();
    await page.getByText('Track transits through a period').click();
    const visits = (name: string) => page.getByRole('region', { name: name + ' visits', exact: true });
    await expect(visits('Jupiter')).toContainText('At event');
    await option(page, 'Transit period', 'Antardasha').click();
    await option(page, 'Moving planet', 'Ketu').click();
    const row = visits('Ketu').getByRole('row').filter({ hasText: 'At event' });
    const house = (await row.getByRole('rowheader').innerText()).split(' · ')[1];
    await option(page, 'Filter visits by house', house).click();
    await expect(visits('Ketu')).toContainText('At event');
    await option(page, 'Filter visits by house', 'All').click();
    await option(page, 'Moving planet', 'Saturn').click();
    await expect(visits('Saturn')).toContainText('At event');
    await fits(page);
  }
});

test('fit sign and planetary periods to a term, check local clock changes and inspect Deha', async ({
  page,
}) => {
  await option(page, 'Advanced tool', 'Events').click();
  await option(page, 'Find event', 'Swearing-in').click();
  await option(page, 'Compress cycle to', 'Years').click();
  await page.getByLabel('Length', { exact: true }).fill('2');
  await expect(page.getByText(/Term ends/)).toContainText('2002');
  await page.getByText(/Compressed Vimshottari/).click();
  await option(page, 'Compressed system', 'Yogini').click();
  await option(page, 'Yogini study', 'Find by time').click();
  await page.getByLabel('Lookup time zone').fill('America/New_York');
  await page.getByLabel('Lookup date').fill('2000-04-02');
  await page.getByLabel('Lookup time', { exact: true }).fill('02:30:00');
  await expect(page.getByText(/A skipped hour/)).toBeVisible();
  await page.getByLabel('Lookup date').fill('2000-10-29');
  await page.getByLabel('Lookup time', { exact: true }).fill('01:30:00');
  await option(page, 'Repeated local time', 'Second').click();
  await expect(page.getByRole('region', { name: 'Yogini at lookup time' })).toContainText('Deha');
  await option(page, 'Period family', 'Sign').click();
  await option(page, 'Compressed system', 'Sudasa').click();
  await expect(page.getByLabel('Lookup date')).toHaveValue('2000-10-29');
  await expect(page.getByRole('region', { name: 'Sudasa at lookup time' })).toContainText('Deha');
  await option(page, 'Inspect entry', 'Deha').click();
  await page.getByText(/Entry chart · Deha/).click();
  await expect(page.getByRole('region', { name: 'Event positions' }).last()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Event positions' })).toHaveCount(2);
  await fits(page);
  await page.getByText('Patyayini Dasha').click();
  await option(page, 'Patyayini study', 'Find by time').click();
  await expect(page.getByRole('region', { name: 'Patyayini at lookup time' })).toContainText('Deha');
  await fits(page);
});

test('optional Drik model runs inside Ephemeris', async ({ page }) => {
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await button(page, 'Load Drik chart · 20 MB').click();
  await expect(page.getByRole('figure', { name: 'Drik chart' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Drik · difference from chart' }).locator('tbody tr'),
  ).toHaveCount(7);
  await fits(page);
  await button(page, 'Close Drik chart').click();
  await expect(page.getByRole('figure', { name: 'Drik chart' })).toHaveCount(0);
});

test('inspect a traditional model and expand the intermediate values', async ({ page }) => {
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await button(page, 'Surya Siddhanta · Makaranda').click();
  await expect(page.getByRole('figure', { name: 'Traditional chart' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Traditional positions' }).locator('tbody tr')).toHaveCount(
    9,
  );
  const mars = page.getByRole('region', { name: 'Traditional positions' }).getByRole('row', { name: /Mars/ });
  const old = await mars.innerText();
  await option(page, 'Manda correction', 'Tables').click();
  expect(await mars.innerText()).not.toEqual(old);
  await expect(page.getByRole('region', { name: 'Traditional Panchang' }).locator('tbody tr')).toHaveCount(4);
  await page.getByText('Compare printed Panchangas').click();
  const printed = page.getByRole('region', { name: 'Darbhanga · 30 Jan 2025' });
  const mercury = printed.getByRole('row', { name: /Mercury/ });
  await expect(mercury).toContainText('-107.6′');
  await option(page, 'Mean motion · Bija', 'Burgess').click();
  await expect(mercury).toContainText('-217.6′');
  await option(page, 'Mean motion · Bija', 'Mercury +16').click();
  await expect(mercury).toContainText('+0.4′');
  const endings = page.getByRole('region', { name: 'Printed Panchanga endings' });
  await expect(endings.locator('tbody tr')).toHaveCount(16);
  await expect(endings.getByRole('row', { name: /Vyatipata/ })).toContainText('20:22:36');
  await expect(endings.getByRole('row', { name: /Vishti/ })).toContainText('15:56:36');
  await expect(endings.getByRole('row', { name: /Shukla Ashtami/ })).toContainText('02:48:00 +1');
  await fits(page);
  await option(page, 'Mean motion · Bija', 'Original').click();
  await page.getByText('Check the corrections').click();
  const checks = page.getByRole('region', { name: 'Mars · worked examples' });
  await expect(checks).toContainText('+0.24′');
  await expect(checks).toContainText('-8.23′');
  await option(page, 'Manda correction', 'Epicycles').click();
  expect(await mars.innerText()).toEqual(old);
  await expect(page.getByRole('region', { name: 'Three stages' }).locator('tbody tr')).toHaveCount(7);
  await fits(page);
});
test('check a printed event or position in IST without using the birth chart', async ({ page }) => {
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await button(page, 'Surya Siddhanta · Makaranda').click();
  await page.getByText('Compare printed Panchangas').click();
  const choose = (name: string) => option(page, 'Panchanga comparison', name).click();
  await option(page, 'Filter printed endings', 'Yoga').click();
  await expect(
    page.getByRole('region', { name: 'Printed Panchanga endings' }).locator('tbody tr'),
  ).toHaveCount(2);
  await choose('End time');
  await button(page, 'Use Darbhanga Tithi example').click();
  const result = page.getByRole('region', { name: /Shukla Ashtami · 02:48:00 \+1 IST/ });
  await expect(result.locator('tbody tr')).toHaveCount(4);
  await expect(result).toContainText('-5.8 min');
  await option(page, 'End date', 'Same day').click();
  await expect(result).toHaveCount(0);
  await option(page, 'End date', 'Next day').click();
  await option(page, 'Printed name', 'Shukla Navami').click();
  await expect(page.getByRole('region', { name: /Shukla Navami ·/ })).toContainText('Found Shukla Ashtami');
  await option(page, 'Printed part', 'Karana').click();
  await button(page, 'Use Darbhanga Karana example').click();
  const pala = page.getByLabel('Pala', { exact: true });
  const ending = page.getByRole('region', { name: 'Vishti · 15:56:36 IST' });
  await expect(ending).toContainText('-6.6 min');
  await pala.fill('60');
  await expect(ending).toHaveCount(0);
  await pala.fill('29');
  await page.getByLabel('Edition and page (optional)').fill('Test page 1');
  const dl = page.waitForEvent('download');
  await button(page, 'Export check as JSON').click();
  const record = JSON.parse(await readFile(await (await dl).path(), 'utf8'));
  expect(record).toMatchObject({
    source: 'Test page 1',
    entry: { date: '2025-02-05', rise: '06:33', name: 'Vishti', time: { ghati: 23, pala: 29 } },
  });
  expect(JSON.stringify(record)).not.toMatch(/New Delhi|2000-01-01/);
  await fits(page);
  await choose('Position');
  await button(page, 'Use Darbhanga Mercury example').click();
  const mercury = page.getByRole('region', { name: /Mercury · .*00:00:00 \+1 IST/ });
  await expect(mercury.locator('tbody tr')).toHaveCount(6);
  await expect(mercury).toContainText('+0.4′');
  await page.getByLabel('Degrees', { exact: true }).fill('30');
  await expect(mercury).toHaveCount(0);
  await page.getByLabel('Degrees', { exact: true }).fill('14');
  await option(page, 'Position time', 'IST clock').click();
  await page.getByLabel('Position · IST').fill('00:00:00');
  await expect(page.getByRole('region', { name: /Mercury · .*00:00:00 IST/ })).not.toContainText('+0.4′');
  await fits(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await choose('End time');
  await expect(ending).toBeVisible();
  await fits(page);
});
test('separate Aaditya day labels from the Kashi clock and flag a boundary', async ({ page }) => {
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await button(page, 'Surya Siddhanta · Makaranda').click();
  await page.getByText('Compare printed Panchangas').click();
  await option(page, 'Panchanga comparison', 'Editions').click();
  const region = page.getByRole('region', { name: 'Aaditya checks' });
  await expect(region).toContainText('3 of 4');
  await expect(region).toContainText('03:57:00 +1');
  await expect(region).toContainText('Times not compared');
  await option(page, 'Manda correction', 'Tables').click();
  await option(page, 'Mean motion · Bija', 'Burgess').click();
  await expect(region).toContainText('-7.9 min');
  await fits(page);
});

test('regional evidence distinguishes printed labels, online clocks and sunrise alone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await option(page, 'Advanced tool', 'Ephemeris').click();
  await button(page, 'Surya Siddhanta · Makaranda').click();
  await page.getByText('Compare printed Panchangas').click();
  await option(page, 'Panchanga comparison', 'Editions').click();
  await option(page, 'Aaditya source', 'City table').click();
  const daily = page.getByRole('region', { name: 'City table endings' });
  for (const [name, rise] of [
    ['Aaditya', '05:18'],
    ['Aadityavaahini', '05:18'],
    ['Sanskrit Academy', '05:09'],
    ['Surya', '05:32'],
    ['Prayaagraaja', '05:22'],
    ['Paaraankusha', '05:11'],
  ]) {
    await option(page, 'Print title', name).click();
    await expect(page.getByRole('region', { name: 'City comparison' })).toContainText(rise);
    await expect(daily.locator('tbody tr')).toHaveCount(4);
    await expect(page.getByRole('region', { name: 'Sunrise positions' }).locator('tbody tr')).toHaveCount(2);
    await fits(page);
  }
  await option(page, 'Reference date', '2026-12-25').click();
  await expect(daily).toContainText('03:05:00 +1');
  await option(page, 'Print title', 'Parmaartha').click();
  await expect(daily).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'City comparison' })).toContainText('07:00 IST');
  await expect(page.getByText('Model only at the reference sunrise')).toBeVisible();
  await fits(page);
});
