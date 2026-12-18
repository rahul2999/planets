import { test, expect, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const fits = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
};

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:4382' || !url.pathname.startsWith('/planets/')) {
      throw new Error('Unexpected request outside the app');
    }
    return route.continue();
  });
  await page.goto('./');
});

test('layout editing preserves the reading order, style and named copies', async ({ page }) => {
  await button(page, 'Explore sample chart').tap();
  const cards = page.locator('article');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toHaveAttribute('id', 'view-D1');
  await expect(cards.last()).toHaveAttribute('id', 'view-D9');
  await button(page, 'Add chart').click();
  await page.getByPlaceholder('Search by name or division').fill('D10');
  await button(page, 'D10 · Dashamsha').click();
  await expect(cards.last()).toBeInViewport();
  await page.getByLabel('D10 chart style').selectOption('South Indian');
  await button(page, 'Edit layout').click();
  await button(page, 'Move D10 up').click();
  await page.getByLabel('Two columns on wider screens').check();
  await button(page, 'Apply changes').click();
  await page.locator('.toolbar button').first().click();
  await page.getByLabel('Layout name').fill('Custom');
  await button(page, 'Save copy').click();
  await page.reload();
  await expect(cards.nth(1)).toHaveAttribute('id', 'view-D10');
  await expect(page.getByLabel('D10 chart style')).toHaveValue('South Indian');
  await button(page, 'Custom').click();
  await page.getByRole('dialog').getByText('Career').click();
  await button(page, 'Collapse D9').click();
  await button(page, 'Jump to chart').click();
  await button(page, 'D9 · Navamsha').click();
  await expect(page.getByLabel('D9 chart style')).toBeInViewport();
  await button(page, 'Replace D9').click();
  await button(page, 'D3 · Drekkana').click();
  await expect(cards.last()).toHaveAttribute('id', 'view-D3');
  await button(page, 'Edit layout').click();
  await button(page, 'Remove D3').click();
  await button(page, 'Apply changes').click();
  await expect(cards).toHaveCount(2);
});

test('keyboard and touch selection work at phone and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 430, 844, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    await page.getByRole('link', { name: 'Home' }).click();
    await fits(page);
    await button(page, 'Explore sample chart').click();
    if (width < 840) await page.getByLabel('D1 chart style').selectOption('Wheel');
    else await page.locator('#view-D1').getByRole('button', { name: 'Wheel' }).click();
    await page.locator('#view-D1 .Moon .disc').tap();
    await expect(page.locator('#view-D1 .reading')).toContainText('Moon in Pisces');
    await page.locator('#view-D1 summary').click();
    await page.locator('#view-D1 button.Jupiter').press('Enter');
    await expect(page.locator('#view-D1 .reading')).toContainText('Jupiter in Sagittarius');
    await fits(page);
    await button(page, 'Chart guide').click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await button(page, 'Dark theme').click();
  }
});

test('birthplace stays separate, and JSON survives a fresh library', async ({ page }) => {
  await page.getByLabel('Birth date').fill('2001-01-01');
  await page.getByLabel('Birth time').fill('10:00');
  await page.getByLabel('Birthplace').fill('Chennai');
  await page.locator('.suggestions button').first().click();
  await page.getByText('Optional details').click();
  await page.getByLabel('Name', { exact: true }).fill('Example');
  await page.getByRole('button', { name: /Change city/ }).click();
  await page.getByLabel('Search cities').fill('Tokyo');
  await page.getByRole('dialog').locator('.choices button').first().click();
  await expect(page.getByLabel('Birthplace')).toHaveValue(/Chennai/);
  await button(page, 'Calculate chart').click();
  await expect(page.locator('h1')).toHaveText('Example');
  expect(page.url()).toMatch(/planets\/#charts$/);
  await expect(page.locator('#view-D1')).toBeVisible();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  const download = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const file = await (await download).path();
  await page.reload();
  await page.getByRole('link', { name: 'Saved' }).click();
  const again = page.waitForEvent('download');
  await button(page, 'Export JSON for Example').click();
  expect((await again).suggestedFilename()).toBe('planets-chart.json');
  await button(page,'Back up charts').click();
  const backup = page.waitForEvent('download');
  await button(page,'Export JSON (1)').click();
  const library = await (await backup).path();
  await page.locator('input[type=file]').setInputFiles(library);
  await expect(button(page,'Save records (0)')).toBeDisabled();
  await button(page,'Close').click();
  await button(page, 'Delete Example').click();
  await button(page, 'Delete chart').click();
  await expect(page.getByText('No saved charts yet')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(library);
  await button(page,'Save records (1)').click();
  await expect(button(page,'Delete Example')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.locator('h1')).toHaveText('Example');
  await expect(page.locator('.chart-title')).toContainText('Chennai');
  await expect(button(page, 'Save')).toBeEnabled();
});

test('calculates a known chart, switches reference settings and shows the changelog', async ({page}) => {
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
  await page.locator('.settings summary').click();
  await page.getByLabel('Ayanamsa').selectOption('Raman');
  await expect(page.locator('main')).not.toContainText('Sagittarius 16° 30');
  await page.getByRole('link', {name:'Changelog'}).click();
  await expect(page.getByRole('heading', {name:'Changelog'})).toBeVisible();
  await fits(page);
});

test('shows analysis, Panchang and two different charts on a phone', async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Save').click();
  await expect(button(page, 'Saved')).toBeVisible();
  await button(page,'Edit').click();
  await page.getByLabel('Birth date').fill('2000-01-16');
  await button(page, 'Calculate chart').click();
  await button(page,'Analysis').click();
  await expect(page.getByText('Ashtakavarga',{exact:true})).toBeVisible();
  await button(page,'Panchang').click();
  await expect(page.locator('main')).toContainText('Tithi');
  await button(page,'Compare').click();
  const star = page.getByRole('row').filter({hasText:'Nakshatra'});
  await expect(star.locator('td').last()).toContainText('Swati');
  await expect(star.locator('td').first()).not.toContainText('Swati');
  await fits(page);
});

test('downloads a positions table and a calendar event locally', async ({page}) => {
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await page.getByLabel('D1 chart style').selectOption('East Indian');
  const svg = page.waitForEvent('download');
  await button(page, 'Download D1 SVG').click();
  expect((await svg).suggestedFilename()).toBe('planets-D1.svg');
  await button(page, 'Positions').click();
  const csv = page.waitForEvent('download');
  await button(page,'Export CSV').click();
  expect((await csv).suggestedFilename()).toBe('planets.csv');
  await button(page,'Timing').click();
  await page.locator('.periods button').first().click();
  const ics = page.waitForEvent('download');
  await button(page,'Export ICS').click();
  expect((await ics).suggestedFilename()).toBe('planets-Mahadasha.ics');
  await fits(page);
});
