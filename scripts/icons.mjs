import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const assets = new URL('../src/assets/', import.meta.url);
const svg = await readFile(new URL('stars.svg', assets), 'base64');
const browser = await chromium.launch({ channel: process.env.PLANETS_BROWSER || 'chrome' });
try {
  const page = await browser.newPage();
  for (const [file, size] of [['stars.png', 512], ['apple-touch-icon.png', 180]]) {
    const png = await page.evaluate(async ({ svg, size }) => {
      const image = new Image();
      image.src = 'data:image/svg+xml;base64,' + svg;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d', { alpha: size !== 180 });
      ctx.drawImage(image, 0, 0, size, size);
      if (size === 180) {
        // Extend the background beneath the corners before the system masks them.
        const [r, g, b] = ctx.getImageData(size / 2, 2, 1, 1).data;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(image, 0, 0, size, size);
      }
      return canvas.toDataURL().split(',')[1];
    }, { svg, size });
    await writeFile(new URL(file, assets), Buffer.from(png, 'base64'));
  }
} finally {
  await browser.close();
}
