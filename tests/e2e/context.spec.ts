import AxeBuilder from '@axe-core/playwright';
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

test('connect natal and divisional stars with the day and search all quarters', async ({ page }) => {
  await option(page, 'Advanced tool', 'Nakshatras').click();
  const stars = page.getByRole('region', { name: 'Moon across charts' });
  await expect(stars).toContainText('Swati');
  await expect(stars).toContainText('Revati');
  await option(page, 'Browse star from', 'D9').click();
  await expect(page.getByRole('region', { name: 'Revati Padas' })).toBeVisible();
  await page.getByLabel('Star, deity', { exact: false }).fill('Aditi');
  await expect(page.getByRole('region', { name: 'Punarvasu Padas' })).toBeVisible();
  await option(page, 'Study planet', 'Mars').click();
  await expect(page.getByRole('region', { name: 'Mars · Latta and aspects' })).toContainText('D9');
  await fits(page);
  await button(page, 'Panchang').click();
  await page.getByText('Tara Bala from each planet').click();
  await expect(page.getByRole('region', { name: 'Tara Bala by graha' }).getByRole('row')).toHaveCount(10);
  await fits(page);
});
test('compare historical boundaries and change the angular reference', async ({ page }) => {
  await option(page, 'Advanced tool', 'Nakshatras').click();
  await page.getByText('Compare unequal Nakshatras').click();
  await expect(page.getByRole('region', { name: 'Star boundaries' })).toContainText('Vishakha');
  await page.getByText('All ending longitudes').click();
  await expect(page.getByRole('region', { name: 'Ending points' })).toContainText('280°56′30″');
  await page.getByText('Lunar subdivisions and graha Tithis').click();
  await expect(page.getByRole('region', { name: 'Chandra subdivisions' })).toContainText('Kriya');
  await option(page, 'Tithi origin', 'Jupiter').click();
  await option(page, 'Amsha division', 'D60').click();
  await expect(page.getByRole('region', { name: 'Graha Amsha and Tithi' })).toContainText('Arc from Jupiter');
  await fits(page);
});
test('compare both Tulya directions, D3 mappings and a dignity cell', async ({ page }) => {
  await option(page, 'Study this division', 'Tulya overlays').click();
  await expect(page.getByRole('region', { name: 'D9 in D1 houses' })).toBeVisible();
  await option(page, 'Overlay direction', 'Amsha Tulya Rashi').click();
  await expect(page.getByRole('region', { name: 'D1 in D9 houses' })).toBeVisible();
  await page.getByLabel('First division').selectOption('D3');
  await option(page, 'Division method', 'Jagannatha').click();
  await expect(page.getByText(/Start in the movable sign/)).toBeVisible();
  await option(page, 'Division method', 'Cyclic · Parivritti').click();
  await fits(page);
  await option(page, 'Advanced tool', 'Strengths').click();
  await page.getByText('Dignity matrix', { exact: true }).click();
  const grid = page.getByRole('region', { name: 'Dignities by division' });
  await grid.getByRole('button', { name: /Saturn D9 / }).click();
  await expect(page.getByText(/Amsa ruler · .*Shodasa/)).toBeVisible();
  await button(page, 'Open Saturn strength details').click();
  await expect(page.getByLabel('Study planet')).toHaveValue('Saturn');
  await expect(page.getByLabel('Study division')).toHaveValue('D9');
  await fits(page);
});
test('read degree distances and check both a chart and a numbered question', async ({ page }) => {
  const tool = (name: string) => option(page, 'Advanced tool', name).click();
  const panel = (name: string) => page.getByRole('region', { name, exact: true });
  await tool('Special degrees');
  const sun = panel('Mrityu Bhaga').getByRole('row').nth(1);
  const distance = sun.getByRole('cell').nth(2);
  const before = await distance.innerText();
  expect(before).toMatch(/\d+\.\d{3}°/);
  await page.getByLabel('Mrityu Bhaga degree').selectOption('Start');
  await expect(distance).toHaveText(before);
  await fits(page);
  await tool('Special points');
  await expect(page.getByRole('heading', { name: 'Badhaka · house 7 in Sagittarius' })).toBeVisible();
  const fortune = panel('Fortuna and Punya Saham');
  await expect(fortune.getByRole('row')).toHaveCount(3);
  await expect(fortune).toContainText('· chart');
  const checks = panel('Prashna cautions');
  await expect(checks).toContainText('Needs birth star');
  await page.getByLabel('Questioner’s birth star').selectOption('Revati');
  await expect(checks).not.toContainText('Unavailable');
  const deha = panel('Special longitudes').getByRole('row').filter({ hasText: 'Deha sphuta' });
  const old = await deha.innerText();
  await option(page, 'Deha input', 'Mandi').click();
  expect(await deha.innerText()).not.toBe(old);
  await fits(page);
  await tool('KP & Prasna');
  const q = panel('Question Sphutas');
  const text = await q.innerText();
  await page.getByLabel('Question number').fill('108');
  expect(await q.innerText()).not.toBe(text);
  await expect(checks.getByRole('row')).toHaveCount(6);
  await fits(page);
  await page.getByLabel('Question number').fill('0');
  await expect(checks).toHaveCount(0);
});
test('study tools keep labels and contrast on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const tool of ['Strengths', 'Nakshatras', 'Special points', 'KP & Prasna']) {
    await option(page, 'Advanced tool', tool).click();
    if (tool === 'Strengths') await page.getByText('Dignity matrix', { exact: true }).click();
    if (tool === 'Nakshatras') {
      await page.getByText('Compare unequal Nakshatras').click();
      await page.getByText('Lunar subdivisions and graha Tithis').click();
    }
    await fits(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
        tool,
      )
      .toEqual([]);
  }
});
