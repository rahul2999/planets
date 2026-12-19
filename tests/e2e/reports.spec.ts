import { test, expect } from '@playwright/test';
import { start, button, fits } from './setup';
test.beforeEach(start);
test('preview omits identifying text by default and fits one page on both paper sizes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await page.getByText('Optional details').click();
  await page.getByLabel('Name', { exact: true }).fill('Example person');
  await page.getByLabel('Notes', { exact: true }).fill('Private example');
  await button(page, 'Calculate chart').click();
  await button(page, 'Reports').click();
  const preview = page.getByRole('region', { name: 'Printable report' });
  await expect(preview).toBeVisible();
  await expect(preview).not.toContainText(/Example person|New Delhi|Private example/);
  await fits(page);
  for (const paper of ['A4', 'Letter']) {
    for (const orientation of ['Portrait', 'Landscape']) {
      await page.getByRole('combobox', { name: 'Paper', exact: true }).selectOption(paper);
      await page.getByLabel('Orientation').selectOption(orientation);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('.chart-title')).toBeHidden();
      const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
      expect(pdf.match(/\/Type\s*\/Page\b/g)?.length, paper + orientation).toBe(1);
      const bounds = /\/MediaBox\s*\[0 0 ([0-9.]+) ([0-9.]+)/.exec(pdf);
      expect(bounds).toBeTruthy();
      if (bounds) expect(+bounds[1] > +bounds[2]).toBe(orientation === 'Landscape');
      await page.emulateMedia({ media: 'screen' });
    }
  }
  await page.getByLabel('Report type').selectOption('Yogas and Doshas');
  await expect(preview).toContainText('Matched Yogas and Doshas · 7');
  await expect(preview).toContainText('Gaja Kesari');
  await expect(preview).toContainText('Potential benefit');
  await expect(preview).toContainText('Possible challenge');
  await expect(preview).not.toContainText(/Chandra Mangala|Example person|New Delhi|Private example/);
  await fits(page);
  await page.emulateMedia({ media: 'print' });
  await expect(preview.getByText('Gaja Kesari', { exact: true })).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.getByLabel('Report type').selectOption('One-page chart');
  await expect(preview).not.toContainText('Gaja Kesari');
  await page.getByLabel('Include names', { exact: true }).check();
  await expect(preview).toContainText('Example person');
  await page.getByLabel('Report type').selectOption('Detailed Kundli');
  await expect(preview).toContainText('Shadbala');
  await expect(preview).not.toContainText('Private example');
  await page.getByLabel('Notes and events').check();
  await expect(preview).toContainText('Private example');
  await fits(page);
  await button(page, 'Hide details').click();
  await expect(preview).not.toContainText(/Example person|Private example/);
});
