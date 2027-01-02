import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Include only public history fields and up to three explicit Change trailers.
function history() {
  try {
    return execFileSync(
      'git',
      [
        'log',
        '--first-parent',
        '-60',
        '--format=%H%x09%cs%x09%s%x09%(trailers:key=Change,valueonly,unfold,separator=%x1f)',
      ],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    )
      .trim()
      .split('\n')
      .map((line) => {
        const [hash, date, subject, changes = ''] = line.split('\t');
        const bullets = changes
          .split('\x1f')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 3);
        return { hash, date, subject, bullets };
      });
  } catch {
    return [];
  }
}

export default defineConfig({
  base: './',
  define: { __HISTORY__: JSON.stringify(history()) },
  build: { assetsInlineLimit: 0 },
  publicDir: 'public',
  test: { include: ['tests/**/*.test.ts'] },
  plugins: [
    react(),
    {
      name: 'static-site',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content:
                "default-src 'none'; connect-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'",
            },
            injectTo: 'head-prepend' as const,
          },
        ];
      },
      generateBundle() {
        const notices = ['react', 'react-dom', 'scheduler', 'lucide-react'].map(
          (name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'),
        );
        const astronomy = readFileSync('node_modules/astronomy-engine/astronomy.js', 'utf8');
        notices.push(astronomy.slice(astronomy.indexOf('MIT License'), astronomy.indexOf('*/')));
        notices.push(readFileSync('CITY_DATA.txt', 'utf8'));
        this.emitFile({
          type: 'asset',
          fileName: 'LICENSE.txt',
          source: [readFileSync('COPYRIGHT.txt', 'utf8'), 'Third-party notices', ...notices].join('\n\n'),
        });
      },
    },
  ],
});
