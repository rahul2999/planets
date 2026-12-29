import { test, expect } from '@playwright/test';
import { start, button, fits, option, radio } from './setup';
test.beforeEach(start);
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
});
test('follow the placements in a guided reading', async ({ page }) => {
  await button(page, 'Summary').click();
  await page.getByText('Guided readings · D1 and D9').click();
  for (const topic of ['Rahu', 'Ketu', 'Atmakaraka', 'Cancellations']) {
    await option(page, 'Reading topic', topic).click();
    if (topic === 'Atmakaraka') await option(page, 'Karaka scheme', '8 bodies').click();
    const parts = page.locator('.guide-pair section');
    await expect(parts).toHaveCount(2);
    for (const part of await parts.all()) {
      await part.locator('summary').first().click();
      await expect(part.locator('li').first()).toContainText(/H\d/);
    }
    await fits(page);
  }
});
test('search visual references and focus the star map', async ({ page }) => {
  await button(page, 'Explore').click();
  await option(page, 'Advanced tool', 'References').click();
  const input = page.getByLabel('Search references');
  await input.fill('Swati');
  await expect(page.locator('.reference dd')).toContainText('Chest');
  await input.clear();
  await option(page, 'Nara region', 'Hands').click();
  await expect(page.locator('.reference dt')).toHaveCount(3);
  await option(page, 'Reference topic', 'Fingers').click();
  await expect(page.locator('.reference dt')).toHaveCount(4);
  await expect(page.locator('.reference svg text').first()).toHaveCSS('text-anchor', 'start');
  await option(page, 'Reference topic', 'Rulers').click();
  await input.fill('D30');
  await expect(page.locator('.reference dt').first()).toContainText('D30');
  await fits(page);
});
test('open optional cultural context and check its sources', async ({ page }) => {
  await button(page, 'Explore').click();
  await expect(page.getByText(/Nakshatra Sukta/)).toHaveCount(0);
  await option(page, 'Advanced tool', 'Practice notes').click();
  await expect(page.getByRole('heading', { name: /Swati.*Vayu/ })).toBeVisible();
  for (const topic of ['Nakshatras', 'Doshas', 'D30', 'Vimshottari', 'Eclipses', 'Transits']) {
    await option(page, 'Practice topic', topic).click();
    await expect(page.locator('.explore cite')).not.toBeEmpty();
    if (topic === 'Vimshottari') await expect(page.getByText(/full hymn/)).toBeVisible();
    await fits(page);
  }
  await option(page, 'Advanced tool', 'References').click();
  await expect(page.getByText(/Varahamihira counts/)).toHaveCount(0);
});
test('save pins to one layout, jump to a chart and print only the chosen cards', async ({ page }) => {
  const pinned = page.getByRole('region', { name: 'Pinned overview' });
  await expect(pinned).toHaveCount(0);
  await button(page, 'Edit layout').click();
  await page.getByText('Pinned overview', { exact: true }).click();
  for (const pin of ['Upcoming events', 'Current periods', 'Chart shortcuts', 'Daily timings'])
    await radio(page, pin).check();
  await button(page, 'Apply changes').click();
  await expect(pinned.getByRole('heading', { level: 3 }).first()).toHaveText('Upcoming events');
  await expect(pinned).toContainText('Rahu Kalam');
  await expect(pinned).toContainText('Antardasha');
  await fits(page);
  await page.locator('.toolbar button').first().click();
  await page.getByLabel('Layout name').fill('Private label');
  await button(page, 'Save copy').click();
  await page.reload();
  await pinned.getByRole('button', { name: /D9/ }).click();
  await expect(page.locator('#view-D9')).toBeInViewport();
  await button(page, 'Edit layout').click();
  await page.getByText('Pinned overview', { exact: true }).last().click();
  await radio(page, 'Current periods', 'Off').check();
  await button(page, 'Apply changes').click();
  await page.emulateMedia({ media: 'print' });
  const paper = await page.evaluate(() => {
    let printed = '';
    window.print = () => {
      // biome-ignore lint/performance/useDomNodeTextContent: Assert the actual visible print content.
      printed = document.body.innerText;
    };
    document.querySelector<HTMLButtonElement>('.workspace-pins button')?.click();
    return printed;
  });
  expect(paper).toMatch(/Full Moon/);
  expect(paper).toContain('Rahu Kalam');
  expect(paper).toContain('Navamsha');
  expect(paper).not.toMatch(/New Delhi|Private label|Antardasha|2000|Birth chart/);
  await page.emulateMedia({ media: 'screen' });
  await expect(page.locator('.pin-print')).toHaveCount(0);
  await page.locator('.toolbar button').first().click();
  await page.getByRole('dialog').getByText('Essentials').click();
  await expect(pinned).toHaveCount(0);
  await page.locator('.toolbar button').first().click();
  await page.getByRole('dialog').getByText('Private label').click();
  await expect(pinned).toContainText('Antardasha');
  await fits(page);
});

test('compare Arudha rulers and restore the original projections', async ({ page }) => {
  await button(page, 'Analysis').click();
  const table = page.getByRole('region', { name: 'Arudha and sign aspects' });
  const original = await table.innerText();
  await option(page, 'Arudha rulers', 'Co-rulers').click();
  await expect(
    table.locator('tbody tr').filter({ has: page.locator('td:first-of-type', { hasText: 'Scorpio' }) }),
  ).toContainText('Ketu');
  await option(page, 'Arudha rulers', 'Extended').click();
  await expect(
    table.locator('tbody tr').filter({ has: page.locator('td:first-of-type', { hasText: 'Taurus' }) }),
  ).toContainText('Moon');
  await fits(page);
  await option(page, 'Arudha rulers', 'Standard').click();
  expect(await table.innerText()).toBe(original);
});
