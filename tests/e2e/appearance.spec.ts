import { test, expect } from '@playwright/test';
import { start, button, fits, option } from './setup';

test.beforeEach(start);

test('preview 50% text, save and restore it, then return to normal with one tap', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 620 });
  const root = page.locator('html');
  const dialog = page.getByRole('dialog', { name: 'Appearance' });
  const slider = dialog.getByRole('slider');
  await button(page, 'Appearance').tap();
  await slider.press('Home');
  await expect(slider).toHaveValue('50');
  await expect(button(page, 'Decrease text size')).toBeDisabled();
  await expect(dialog.locator('.appearance-preview')).toHaveCSS('font-size', '7.5px');
  await expect(root).toHaveCSS('font-size', '15px');
  await button(page, 'Increase text size').tap();
  await expect(slider).toHaveValue('55');
  await option(page, 'Text size presets', '50%').tap();
  await button(page, 'Apply').tap();
  await page.reload();
  await expect(root).toHaveCSS('font-size', '7.5px');
  await button(page, 'Appearance').tap();
  await expect(slider).toHaveValue('50');
  await expect(button(page, 'Apply')).toBeInViewport();
  await expect(button(page, 'Apply')).toHaveCSS('font-size', '14px');
  await option(page, 'Text size presets', '85%').tap();
  await button(page, 'Close').tap();
  await expect(root).toHaveCSS('font-size', '7.5px');
  await button(page, 'Appearance').tap();
  await option(page, 'Text size presets', '100%').tap();
  await button(page, 'Apply').tap();
  await expect(root).toHaveCSS('font-size', '15px');
  await fits(page);
});
