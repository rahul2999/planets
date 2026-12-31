import { test, expect } from '@playwright/test';
import { button, option, start, fits } from './setup';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await start({ page });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Predictions').click();
});

test('explains the clues and follows a planet into the correct house profile', async ({ page }) => {
  const region = page.getByRole('region', { name: 'Predictions' });
  await expect(region).toContainText('Rules the rising sign');
  await region.getByText('What makes a placement stand out?').click();
  await expect(region).toContainText('3°');
  await fits(page);
  await page.reload();
  await option(page, 'Prediction view', 'All planets').click();
  await expect(region.getByRole('article')).toHaveCount(9);
  const moon = region.getByRole('article', { name: 'Moon in house 5' });
  await expect(moon).toContainText('Swati');
  await expect(moon).toContainText('Watch for');
  await expect(moon).toContainText('Janma · Identity');
  await fits(page);
  await moon.getByRole('button').click();
  await expect(option(page, 'House to study', 'H5')).toHaveAttribute('aria-pressed', 'true');
});

test('read a period, step across a boundary and restore the same pair on reload', async ({ page }) => {
  await option(page, 'Prediction view', 'Dashas').click();
  const date = page.getByLabel('Dasha date', { exact: true });
  const result = page.getByRole('region', { name: 'Combined outlook' });
  await date.fill('2000-01-01');
  await expect(result.getByRole('heading')).toContainText('Rahu /');
  await expect(page.locator('.lord-context').first()).toContainText('no separate Shadbala');
  await expect(page.locator('.lord-transit').first()).toContainText('No node BAV');
  await expect(button(page, 'Previous Antardasha')).toBeDisabled();
  await expect(result).toContainText('Asia/Kolkata');
  const initial = await result.getByRole('heading').innerText();
  await button(page, 'Next Antardasha').click();
  await expect(result.getByRole('heading')).not.toHaveText(initial);
  const next = await result.getByRole('heading').innerText();
  await page.reload();
  await expect(result.getByRole('heading')).toHaveText(next);
  await button(page, 'Previous Antardasha').click();
  await expect(result.getByRole('heading')).toHaveText(initial);
  await date.fill('2024-04-08');
  await expect(page.getByRole('region', { name: 'Vimshottari outlook' })).toContainText('12:00:00');
  const major = page.locator('.lord-context').first();
  await expect(major).toContainText('Birth Tara · Sadhana');
  await expect(major).toContainText('106.6%');
  await expect(major).toContainText('Saturn in Aquarius');
  await expect(major).toContainText('BAV 2/8 · SAV 32');
  await expect(major).toContainText('keeping a long-term commitment may take extra work');
  const transit = page.locator('.lord-transit').last();
  const firstSign = await transit.locator('p').first().innerText();
  const label = await result.locator('.tone').innerText();
  await date.fill('2024-07-08');
  await expect(transit.locator('p').first()).not.toHaveText(firstSign);
  await expect(result.locator('.tone')).toHaveText(label);
  await expect(major).toContainText('106.6%');
  await fits(page);
  const comparison = page.getByRole('region', { name: 'Subperiod comparison' });
  await expect(comparison.getByRole('button')).toHaveCount(9);
  await comparison.getByRole('button').last().click();
  await expect(result).toBeFocused();
  await expect(result.locator('.tone')).toHaveText(/Supportive|Challenging|Mixed|No clear lean/);
  await result.getByText('How to read this period').click();
  await expect(result).toContainText('120 Dasha years');
  await fits(page);
  await date.fill('1990-01-01');
  await expect(page.getByRole('alert')).toContainText('valid local day');
  await button(page, 'Now').click();
  await expect(comparison.getByRole('button', { pressed: true })).toContainText('Now');
});
test('jump from Timing to the birth balance and a nested Antardasha', async ({ page }) => {
  await button(page, 'Timing').click();
  await page.locator('.periods').first().locator('button').first().click();
  await button(page, 'Read Mahadasha').first().click();
  await expect(page.getByLabel('Dasha date', { exact: true })).toHaveValue('2000-01-01');
  await button(page, 'Timing').click();
  await page.locator('.periods').first().locator('button').first().click();
  await page.getByRole('group', { name: 'Antardasha periods' }).locator('button').last().click();
  await button(page, 'Read Antardasha').click();
  await expect(page.getByRole('region', { name: 'Combined outlook' }).getByRole('heading')).toHaveText(
    'Rahu / Mars',
  );
});

test('follow the date down six levels without narrowing the list, then jump back', async ({ page }) => {
  await button(page, 'Timing').click();
  await page.getByLabel('Explore date').fill('2025-04-01');
  await button(page, 'Go to Vimshottari').click();
  await expect(page.locator('#vimshottari')).toBeFocused();
  const active = page.getByRole('group', { name: 'Active periods' });
  await expect(active.getByRole('button')).toHaveCount(6);
  const browser = page.locator('.period-browser');
  const list = browser.locator('.periods');
  const width = await list.evaluate((e) => e.clientWidth);
  for (let i = 0; i < 6; i++) {
    await expect(list.locator('[aria-current=time]')).toHaveCount(1);
    expect(await list.evaluate((e) => e.clientWidth)).toBe(width);
    await list.locator('[aria-current=time]').click();
    await fits(page);
  }
  await expect(browser.getByRole('heading', { name: /Deha/ })).toBeVisible();
  await button(page, 'All periods').click();
  await active.getByRole('button').nth(1).click();
  await expect(page.getByRole('group', { name: 'Pratyantardasha periods' }).getByRole('button')).toHaveCount(
    9,
  );
  await expect(list.locator('.period-bar i')).toHaveCount(9);
  await fits(page);
});

test('connect a life topic to an upcoming period and return to the selected house', async ({ page }) => {
  await option(page, 'Prediction view', 'Life areas').click();
  const area = page.getByRole('region', { name: 'Life area' });
  const links = page.getByRole('region', { name: 'Period connections' });
  await expect(area).toContainText('Work and public roles');
  await expect(page.getByRole('group', { name: 'Life topic' }).getByRole('button')).toHaveCount(12);
  await option(page, 'Life topic', 'Partnerships').click();
  await expect(area).toContainText('Jupiter rules and aspects H7');
  await expect(links.locator('.outlook-row')).toHaveCount(3);
  await fits(page);
  const first = links.locator('.outlook-row').first();
  const headline = await first.locator('strong').innerText();
  await first.click();
  await expect(page.getByRole('region', { name: 'Combined outlook' }).getByRole('heading')).toHaveText(
    headline,
  );
  await option(page, 'Prediction view', 'Life areas').click();
  await page.reload();
  await expect(option(page, 'Life topic', 'Partnerships')).toHaveAttribute('aria-pressed', 'true');
  await expect(links).toContainText('Selected date');
  await button(page, 'Open H7 →').click();
  await expect(option(page, 'House to study', 'H7')).toHaveAttribute('aria-pressed', 'true');
});

test('the next change follows the exact boundary and opens the upcoming house', async ({ page }) => {
  await option(page, 'Prediction view', 'Dashas').click();
  await page.getByLabel('Dasha date', { exact: true }).fill('2024-04-08');
  const next = page.getByRole('region', { name: 'Next period change' });
  const target = (await next.getByRole('heading').innerText()).split(' → ')[1];
  await button(page, 'Read next period →').click();
  const result = page.getByRole('region', { name: 'Combined outlook' });
  await expect(result.getByRole('heading')).toHaveText(target);
  await button(page, 'Previous Antardasha').click();
  const focus = next.getByRole('button', { name: /Explore next focus/ });
  const h = (await focus.innerText()).split(' · ')[1];
  await focus.click();
  await expect(page.getByRole('region', { name: 'Life area' })).toContainText(h + ' · ');
  await expect(page.getByRole('region', { name: 'Period connections' })).toContainText(target);
  await fits(page);
});
