import { expect, type Locator, type Page } from '@playwright/test';

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
export const fits = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
};

export async function start({ page }: { page: Page }) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:4382' || !url.pathname.startsWith('/planets/')) {
      throw new Error('Unexpected request outside the app');
    }
    return route.continue();
  });
  await page.goto('./');
}

export const option = (page: Page, label: string, name: string) =>
  page.getByRole('group', { name: label, exact: true }).getByRole('button', { name, exact: true });

export const radio = (scope: Page | Locator, label: string | RegExp, name: 'On' | 'Off' = 'On') =>
  scope
    .getByRole('radiogroup', { name: label, exact: typeof label === 'string' })
    .getByRole('radio', { name, exact: true });
