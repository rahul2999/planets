import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 0 },
  publicDir: false,
  test: { include: ['tests/**/*.test.ts'] },
  plugins: [
    react(),
    {
      name: 'static-site',
      apply: 'build',
      transformIndexHtml() {
        return [{
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'",
          },
          injectTo: 'head-prepend' as const,
        }];
      },
      generateBundle() {
        const notices = ['react', 'react-dom', 'scheduler', 'lucide-react'].map(name =>
          name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'));
        this.emitFile({
          type: 'asset', fileName: 'LICENSE.txt',
          source: [readFileSync('LICENSE', 'utf8'), ...notices].join('\n\n'),
        });
      },
    },
  ],
});
