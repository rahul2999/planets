import { test, expect } from '@playwright/test';
import { button, radio, start, fits, option } from './setup';
test.use({ timezoneId: 'Asia/Kolkata' });
test.beforeEach(start);
test.beforeEach(async ({ page }) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
});
test('all chart sections stay in sight on phones and desktops', async ({ page }) => {
  const nav = page.getByRole('group', { name: 'Chart tools' });
  const topics = nav.getByRole('button');
  await expect(topics).toHaveCount(11);
  for (const width of [320, 360, 362, 375, 390, 735, 736, 840, 871, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    const { rows, visible } = await topics.evaluateAll((buttons) => {
      const bounds = buttons.map((button) => button.getBoundingClientRect());
      return {
        rows: new Set(bounds.map((r) => Math.round(r.top))).size,
        visible: bounds.every((r) => r.left >= 0 && r.right <= window.innerWidth && r.height >= 36),
      };
    });
    expect(rows, String(width)).toBe(width <= 735 ? 2 : 1);
    expect(visible, String(width)).toBe(true);
    await fits(page);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await button(page, 'Charts').press('End');
  await expect(button(page, 'Tools')).toBeFocused();
  await button(page, 'Tools').press('ArrowLeft');
  await expect(button(page, 'Explore')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Explore')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Analysis').tap();
  await button(page, 'Go to Arudha Padas').tap();
  const bottom = await nav.evaluate((el) => el.getBoundingClientRect().bottom);
  const top = await page.locator('#arudhas').evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(bottom);
});

test('jump straight from the chart overview to the matches, houses and advanced tools', async ({ page }) => {
  for (const width of [320, 390, 844, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    await button(page, 'Summary').click();
    const summary = page.getByRole('region', { name: 'Chart summary' });
    await expect(summary).toContainText('Gaja Kesari');
    await expect(summary).toContainText('Mercury is in Sagittarius, house 7');
    await expect(summary.locator('.house-list > span')).toHaveCount(13);
    await fits(page);
    await summary.getByRole('button', { name: /Yogas and Doshas/ }).click();
    await expect(page.locator('#yoga-title')).toBeFocused();
    await expect(page.locator('#yoga-title')).toBeInViewport();
    await button(page, 'Summary').click();
    await page.locator('.house-list').click();
    await expect(page.locator('#houses')).toBeFocused();
    await button(page, 'Tools').click();
    await page.getByLabel('Find a chart tool').fill('kalachakra');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Rasi Dashas/ })
      .click();
    await expect(option(page, 'Advanced tool', 'Rasi Dashas')).toHaveAttribute('aria-pressed', 'true');
    await expect(option(page, 'Sign system', 'Kalachakra')).toHaveAttribute('aria-pressed', 'true');
    await fits(page);
  }
});
test('open the second division in one press, then find a tool by keyboard', async ({ page }) => {
  await button(page, 'Go to D9').click();
  await expect(page.locator('#view-D9')).toBeInViewport();
  await button(page, 'Tools').click();
  const field = page.getByLabel('Find a chart tool');
  await field.fill('ashtakavarga');
  await field.press('Enter');
  await expect(page.locator('#bindus')).toBeFocused();
  await button(page, 'Tools').click();
  await page.getByLabel('Find a chart tool').fill('Maheswara');
  await page.getByLabel('Find a chart tool').press('Enter');
  await expect(page.locator('#jaimini')).toBeFocused();
  await button(page, '8 bodies').click();
  await expect(page.getByText(/as Atmakaraka and the eight-body/)).toBeVisible();
  await button(page, 'More chart actions').click();
  await expect(button(page, 'Print')).toBeVisible();
  await button(page, 'New chart').click();
  await expect(page.getByLabel('Birth date')).toHaveValue('');
});

test('a search opens the precise sign system and keeps the event when switching', async ({ page }) => {
  await button(page, 'Tools').click();
  const field = page.getByLabel('Find a chart tool');
  await field.fill('Brahma');
  await expect(button(page, 'Pin Jaimini roles')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('button', { name: /^Jaimini roles/ })).toBeVisible();
  await field.press('Enter');
  await expect(option(page, 'Sign system', 'Brahma')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Tools').click();
  await field.fill('Sthira');
  await field.press('Enter');
  await expect(option(page, 'Sign system', 'Sthira')).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Event date').fill('2003-02-01');
  await option(page, 'Sign system', 'Padanaathaamsa').click();
  await expect(page.getByLabel('Period division')).toHaveValue('D9');
  await option(page, 'Sign system', 'Rudramsa Mandooka').click();
  await expect(page.getByText(/D11 only/)).toBeVisible();
  await button(page, 'Tools').click();
  await field.fill('Ubhaya Paryaya');
  await field.press('Enter');
  await expect(option(page, 'Sign system', 'Ubhaya Paryaaya')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Period division')).toHaveValue('D6');
  await expect(page.getByLabel('Event date')).toHaveValue('2003-02-01');
  await expect(page.getByRole('region', { name: 'Running signs' })).toBeVisible();
  await fits(page);
});

test('search lunar day periods, then switch from a planetary to a sign entry', async ({ page }) => {
  await button(page, 'Tools').click();
  const field = page.getByLabel('Find a chart tool');
  await field.fill('Tithi Ashtottari');
  await field.press('Enter');
  await expect(option(page, 'Dasha system', 'Tithi Ashtottari')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/Kalachakra lunar-day lord/)).toBeVisible();
  await option(page, 'Dasha system', 'Moola').click();
  await page.getByLabel('Moola reference').selectOption('Lagna, Moon or Sun');
  await expect(page.getByRole('region', { name: 'Periods at event' })).toContainText('Deha');
  await option(page, 'Dasha system', 'Tara').click();
  await expect(page.getByLabel('Starting star from')).toHaveCount(0);
  await option(page, 'Dasha system', 'Rasi-Bhukta Vimshottari').click();
  await option(page, 'Inspect period', 'Antardasha').click();
  await expect(page.getByRole('region', { name: 'Subperiods' }).getByRole('row')).toHaveCount(13);
  await page.getByText(/Period entry chart/).click();
  await expect(page.getByRole('region', { name: 'Event positions' })).toBeVisible();
  await fits(page);
});

test('historical chart opens on the same instant as the birth chart', async ({ page }) => {
  await button(page, 'Tools').click();
  const input = page.getByLabel('Find a chart tool');
  await input.fill('Julian');
  await input.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: 'JD 2451545.000000' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Clock', exact: true }).selectOption('Fixed offset');
  await page.getByLabel('Minutes east of UT').fill('330');
  await page.getByLabel('Chart time', { exact: true }).fill('17:30:00');
  await expect(page.locator('.historical')).toContainText('JD 2451545.000000');
  await page.getByLabel('Year', { exact: true }).fill('5400');
  await page.getByRole('combobox', { name: 'Era', exact: true }).selectOption('BCE');
  await expect(page.getByRole('region', { name: 'Historical positions' })).toBeVisible();
  await fits(page);
  await button(page, 'Summary').click();
  await expect(page.getByRole('region', { name: 'Chart summary' })).toContainText(
    'Mercury is in Sagittarius, house 7',
  );
});

test('mobile tables keep short row labels intact and in view while scrolling', async ({ page }) => {
  await button(page, 'Analysis').click();
  for (const width of [320, 375, 390, 450, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of [
      'Arudha and sign aspects',
      'Planet projections',
      'Ashtakavarga scores',
      'Karaka rankings',
      'Tara Bala table',
      'Shadbala components',
      'Planetary aspects',
    ]) {
      const table = page.getByRole('region', { name, exact: true });
      await expect(table).toBeVisible();
      const stats = await table.evaluate((region) => {
        region.scrollLeft = 0;
        const row = region.querySelector('tbody th') as HTMLElement;
        const x = row.getBoundingClientRect().left;
        region.scrollLeft = region.scrollWidth;
        const broken = Array.from(region.querySelectorAll('th:first-child'))
          .filter((th) => {
            const range = document.createRange();
            range.selectNodeContents(th);
            return (
              !th.textContent?.trim().includes(' ') &&
              new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size > 1 &&
              !th.querySelector('button')
            );
          })
          .map((th) => th.textContent);
        const moved = Math.abs(row.getBoundingClientRect().left - x);
        region.scrollLeft = 0;
        return { broken, moved };
      });
      expect(stats.broken, name).toEqual([]);
      expect(stats.moved, name).toBeLessThan(1);
    }
    await fits(page);
  }
});

test('jump between analysis, positions and timing by touch', async ({ page }) => {
  for (const [screen, name, target] of [
    ['Analysis', 'Arudha Padas', '#arudhas'],
    ['Positions', 'Bhava Chalit', '#houses'],
    ['Timing', 'Transit finder', '#transit-finder'],
  ]) {
    await button(page, screen).tap();
    await button(page, 'Go to ' + name).tap();
    await expect(page.locator(target)).toBeFocused();
    await expect(page.locator(target)).toBeInViewport();
    await fits(page);
  }
});

test('each chart keeps its own Nakshatras when the reference, style or visible rows change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const d1 = page.locator('#view-D1');
  const d9 = page.locator('#view-D9');
  const pair = page.getByTitle('Open D1 Nakshatras');
  await expect(pair).toContainText('Ardra');
  await expect(pair).toContainText('Swati');
  await expect(page.getByTitle('Open D9 Nakshatras')).toContainText('Revati');
  await expect(d1.locator('.positions .planet-star')).toHaveCount(12);
  await expect(d1.locator('button.Moon')).toContainText('Swati');
  await expect(d1.locator('button.Moon')).toContainText('Pada 4 · Rahu');
  await expect(d9.locator('button.Moon')).toContainText('Revati');
  await page.getByLabel('D1 first house or Rashi').selectOption('8');
  await option(page, 'D1 display options', 'Wheel').tap();
  await expect(pair).toContainText('Ardra');
  await d1.locator('button.Moon').tap();
  await expect(d9.locator('.reading')).toContainText('D1 · Swati');
  await option(page, 'D1 display options', 'Table').tap();
  await button(page, 'Collapse D1').tap();
  await pair.tap();
  const map = page.getByRole('region', { name: 'Nakshatra map' });
  await expect(map.getByRole('row')).toHaveCount(28);
  await expect(map.getByRole('row').filter({ hasText: 'Swati' })).toContainText('Moon 4');
  await expect(map.getByRole('row').filter({ hasText: 'Ardra' })).toContainText('Asc 3');
  await fits(page);
  await button(page, 'Close').tap();
  await button(page, 'Expand D1').tap();
  await expect(d1.locator('.positions .planet-star')).toHaveCount(12);
  await fits(page);
});

test('outer planets stay selectable across divisions and can be hidden on this device', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const d1 = page.locator('#view-D1');
  const d9 = page.locator('#view-D9');
  for (const name of ['Uranus', 'Neptune', 'Pluto']) {
    await d1.locator('button.' + name).tap();
    await expect(d9.locator('.reading')).toContainText(name);
    await expect(d1.locator('.reading')).toContainText('Nakshatra');
    await expect(d1.locator('.marker.' + name)).toHaveClass(/active/);
  }
  await page.reload();
  await expect(d1.locator('button.Pluto')).toHaveAttribute('aria-pressed', 'true');
  await option(page, 'D1 display options', 'Wheel').tap();
  await d1.locator('.marker.Neptune .disc').tap();
  await expect(d9.locator('button.Neptune')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTitle('Open D1 Nakshatras').tap();
  await expect(page.getByRole('dialog')).toContainText('Neptune');
  await button(page, 'Close').tap();
  await button(page, 'Appearance').click();
  await radio(page.getByRole('dialog'), 'Outer planets', 'Off').check();
  await button(page, 'Apply').click();
  await expect(d1.locator('button.Sun')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(d1.locator('.positions button')).toHaveCount(9);
  await button(page, 'Positions').click();
  const table = page.getByRole('region', { name: 'Planetary details' });
  await expect(table.locator('tbody tr')).toHaveCount(9);
  await radio(page, 'Outer planets').check();
  await expect(table.locator('tbody tr')).toHaveCount(12);
  await expect(table).toContainText('Pluto');
  await fits(page);
});

test('quick transits move a chart without changing the birth date', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await button(page, 'Transits').click();
  const date = page.getByLabel('Explore date'),
    time = page.getByLabel('Transit time');
  const chart = page.getByRole('figure', { name: 'Transit chart' });
  await expect(chart).toBeVisible();
  await expect(page.getByText(/Live · Asia/)).toBeVisible();
  await date.fill('2024-01-31');
  await time.fill('23:10:00');
  const first = await chart.locator('figcaption').innerText();
  await button(page, 'Next month').click();
  await expect(date).toHaveValue('2024-02-29');
  await expect(chart.locator('figcaption')).not.toHaveText(first);
  await button(page, 'Next year').click();
  await expect(date).toHaveValue('2025-02-28');
  await button(page, 'Previous year').click();
  await expect(date).toHaveValue('2024-02-29');
  await button(page, 'Next month').click();
  await expect(date).toHaveValue('2024-03-31');
  await button(page, 'Next hour').click();
  await expect(date).toHaveValue('2024-04-01');
  await expect(time).toHaveValue(/00:10/);
  await page.reload();
  await expect(date).toHaveValue('2024-04-01');
  await expect(time).toHaveValue(/00:10/);
  await fits(page);
  await button(page, 'Now').click();
  await expect(page.getByText(/Live · Asia/)).toBeVisible();
  await button(page, 'Charts').click();
  await expect(page.locator('.summary')).toContainText('Swati');
});

test('keep a transit house through time changes and reload without moving birth houses', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await button(page, 'Transits').click();
  await page.getByLabel('Explore date').fill('2024-01-31');
  await page.getByLabel('Transit time').fill('23:10:00');
  const chart = page.getByRole('figure', { name: 'Transit chart' });
  const first = chart.locator('.transit-first');
  const table = page.getByRole('region', { name: 'Transits compared with birth' });
  const before = await table.innerText();
  await expect(first).toHaveText('H1 · Virgo');
  await option(page, 'Transit chart houses', 'Birth · Gemini').tap();
  await expect(first).toHaveText('H1 · Gemini');
  // Rahu occupies the centre, so tap the clear left side of the diamond.
  const target = chart.locator('.house-hit[data-sign="11"]');
  const box = await target.boundingBox();
  if (!box) throw new Error('Missing Pisces house');
  await target.tap({ position: { x: box.width * 0.24, y: box.height / 2 } });
  await expect(first).toHaveText('H1 · Pisces');
  await button(page, 'Next sign for house 1').press('Enter');
  await expect(first).toHaveText('H1 · Aries');
  await button(page, 'Previous sign for house 1').press('Space');
  await expect(first).toHaveText('H1 · Pisces');
  expect(await table.innerText()).toBe(before);
  await page.getByLabel('Transit time').fill('02:10:00');
  await expect(first).toHaveText('H1 · Pisces');
  await page.reload();
  await expect(first).toHaveText('H1 · Pisces');
  await expect(chart.locator('.asc-marker')).toHaveCount(1);
  await fits(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await option(page, 'Transit chart houses', 'Transit Lagna').click();
  await expect(chart.locator('.sign-tag').first()).toHaveClass(/asc-marker/);
  await button(page, 'Charts').click();
  await expect(page.getByLabel('D1 first house or Rashi')).toHaveValue('2');
  await fits(page);
});

test('a return opens the selected chart, then restores its row and date', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await button(page, 'Timing').click();
  await page.getByLabel('Explore date').fill('2025-06-08');
  await button(page, 'Go to Returns').click();
  const table = page.getByRole('region', { name: 'Personal timeline' });
  await option(page, 'Return timeline', 'Saturn').click();
  const first = table.getByRole('listitem').first();
  await expect(first).toContainText('Sign entry');
  await expect(first).toContainText('Exact return');
  await expect(first).toContainText('30 Jul 2028');
  await expect(first).toContainText('2028');
  await expect(first).toContainText('Pass 1/3');
  await first.getByRole('button').click();
  await expect(page.getByLabel('Explore date')).toHaveValue('2028-07-30');
  await expect(page.locator('.return-reading')).toContainText('Saturn return 1');
  await expect(page.locator('.quick-transit figcaption')).toContainText('Saturn');
  await button(page, 'Back to timeline').click();
  await expect(page.getByLabel('Explore date')).toHaveValue('2025-06-08');
  await expect(first.getByRole('button')).toBeFocused();
  await option(page, 'Return timeline', 'Rahu & Ketu').click();
  await expect(table).toContainText('Nodal reversal 1');
  await expect(table).toContainText('Nodal return 1');
  await expect(first).toContainText('Exact reversal');
  await expect(first).toContainText('Ketu in');
  const secondReversal = table.getByRole('button', { name: /Nodal reversal 2/ });
  await expect(secondReversal).toContainText('Rahu in Capricorn · Ketu in Cancer');
  await expect(secondReversal).toContainText('5 Dec 2026');
  await expect(secondReversal).toContainText('25 Nov 2027');
  await secondReversal.click();
  await expect(page.locator('.return-reading')).toContainText('since 5 Dec 2026');
  await expect(page.getByLabel('Explore date')).toHaveValue('2027-11-25');
  await button(page, 'Back to timeline').click();
  await expect(secondReversal).toBeFocused();
  await fits(page);
  await table.getByRole('button').first().click();
  await expect(page.locator('.return-reading')).toContainText('Rahu reaches natal Ketu');
  await button(page, 'Back to timeline').click();
  await option(page, 'Return timeline', 'Major periods').click();
  await expect(table).toContainText('Age 0');
  await expect(table).toContainText('Mahadasha');
  await fits(page);
});
test.describe('transits away from the birthplace', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });
  test('keeps the same instant across local midnight, clock changes and reload', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    // Leave the navigation performance entries intact for chart reload.
    await page.evaluate(() => {
      Date.now = () => Date.parse('2025-01-01T04:30:00Z');
    });
    await button(page, 'Transits').click();
    const date = page.getByLabel('Explore date');
    const time = page.getByLabel('Transit time');
    await expect(date).toHaveValue('2024-12-31');
    await expect(time).toHaveValue(/20:30/);
    await expect(page.getByText(/Next 31 days from/)).toContainText('31 Dec 2024');
    await time.fill('23:15:00');
    const chart = page.getByRole('region', { name: 'Transits compared with birth' });
    const original = await chart.innerText();
    await button(page, 'Birthplace time').click();
    await expect(date).toHaveValue('2025-01-01');
    await expect(time).toHaveValue(/12:45/);
    await expect(page.getByText(/Next 31 days from/)).toContainText('1 Jan 2025');
    expect(await chart.innerText()).toBe(original);
    await fits(page);
    await page.reload();
    await expect(time).toHaveValue(/12:45/);
    await button(page, 'Local time').click();
    await expect(date).toHaveValue('2024-12-31');
    await expect(time).toHaveValue(/23:15/);
    await date.fill('2025-03-09');
    await time.fill('02:15:00');
    await expect(page.getByText(/Choose an existing local time/)).toBeVisible();
    await date.fill('2025-11-02');
    await time.fill('01:15:00');
    await option(page, 'Repeated time', 'Second').click();
    await expect(page.locator('.transit-clock')).toContainText('UTC−08:00');
    await button(page, 'Birthplace time').click();
    await expect(time).toHaveValue(/14:45/);
    await button(page, 'Local time').click();
    await expect(option(page, 'Repeated time', 'Second')).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => {
      Date.now = () => Date.parse('2025-01-01T04:30:00Z');
    });
    await button(page, 'Now').click();
    await expect(date).toHaveValue('2024-12-31');
    await fits(page);
  });
});

test('pin a section and a period system on a phone and reopen each after reload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const field = page.getByLabel('Find a chart tool');
  await button(page, 'Tools').click();
  await field.fill('Ṣaḍbala');
  await button(page, 'Pin Shadbala').click();
  await field.fill('Brahma');
  await button(page, 'Pin Brahma').click();
  await field.fill('नक्षत्र');
  await field.press('Enter');
  await expect(option(page, 'Advanced tool', 'Nakshatras')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await button(page, 'Open pinned Shadbala').click();
  await expect(page.locator('#power')).toBeFocused();
  await button(page, 'Open pinned Brahma').click();
  await expect(option(page, 'Sign system', 'Brahma')).toHaveAttribute('aria-pressed', 'true');
  await fits(page);
  await button(page, 'Tools').click();
  await button(page, 'Remove Brahma shortcut').click();
  await button(page, 'Unpin Shadbala').click();
  await button(page, 'Close').click();
  await expect(page.getByRole('group', { name: 'Pinned tools' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('planets.pinned-tools.1'))).toBeNull();
});

test('Timing ends at the last widget while the returns list scrolls independently', async ({ page }) => {
  await button(page, 'Timing').click();
  const list = page.getByRole('region', { name: 'Personal timeline' });
  await list.getByRole('button').last().waitFor();
  await page.locator('.timing-grid .event-list:visible').first().waitFor();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    await list.evaluate((el) => {
      el.scrollTop = 0;
    });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const gap = await page
      .locator('.timing-grid > :last-child')
      .evaluate((el) => window.innerHeight - el.getBoundingClientRect().bottom);
    expect(gap, String(width)).toBeLessThanOrEqual(100);
    expect(gap, String(width)).toBeGreaterThanOrEqual(0);
    await list.getByRole('button').last().scrollIntoViewIfNeeded();
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await fits(page);
  }
});
