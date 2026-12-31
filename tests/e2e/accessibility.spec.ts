import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { start, button, option } from './setup';

test.beforeEach(start);

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect
    .soft(violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary])]))
    .toEqual([]);
}

test('check light and dark pages with automated accessibility rules', async ({ page }) => {
  await audit(page);
  await button(page, 'Appearance').click();
  await audit(page);
  await button(page, 'Close').click();
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await audit(page);
  await button(page, 'Dark theme').click();
  await audit(page);
  await button(page, 'Predictions').click();
  await page.getByRole('region', { name: 'Predictions' }).waitFor();
  await audit(page);
  await option(page, 'Prediction view', 'Life areas').click();
  await audit(page);
  await option(page, 'Prediction view', 'Dashas').click();
  await audit(page);
  await button(page, 'Positions').click();
  await audit(page);
});

test('audit Panchang and analysis widgets with a keyboard-accessible detail view', async ({ page }) => {
  await page.getByRole('button', { name: /View Panchang/ }).click();
  await audit(page);
  await page.keyboard.press('Escape');
  await page.getByLabel('Birth date').fill('2000-01-01');
  await page.getByLabel('Birth time').fill('17:30');
  await page.getByLabel('Birthplace').fill('New Delhi');
  await page.locator('.suggestions button').first().click();
  await button(page, 'Calculate chart').click();
  await button(page, 'Analysis').click();
  await audit(page);
  await button(page, 'Timing').click();
  await page.getByRole('region', { name: 'Upcoming transits' }).waitFor();
  await audit(page);
  await page.getByLabel('Explore date').fill('2024-04-08');
  await option(page, 'Transit search', 'Month').click();
  await page.getByRole('group', { name: 'Personal calendar' }).waitFor();
  await page.getByText('Calendar reminders (0)').click();
  await button(page, 'Add custom date').click();
  await page.getByText('Add a Hora', { exact: true }).click();
  await page.getByRole('region', { name: 'Hora intervals' }).getByRole('button').first().waitFor();
  await audit(page);
});
