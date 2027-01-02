import { test } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';

const root = process.cwd();

test('the static bundle contains only local app assets and licenses', async () => {
  const result = await build({ build: { write: false }, logLevel: 'error' });
  if (!('output' in result)) throw new Error('Expected a single build');
  const files = result.output.map((file) => file.fileName);
  assert.ok(files.includes('index.html') && files.includes('LICENSE.txt'));
  const notice = result.output.find((file) => file.fileName === 'LICENSE.txt');
  assert.ok(notice?.type === 'asset');
  const [rights, credits] = String(notice.source).split('Third-party notices');
  assert.match(rights, /All rights reserved/);
  assert.doesNotMatch(rights, /Permission is hereby granted/i);
  assert.match(credits, /MIT License/);
  assert.match(credits, /GeoNames/);
  assert.match(rights, /CC BY-SA 4\.0/);
  for (const file of result.output) {
    assert.match(file.fileName, /^(index\.html|LICENSE\.txt|assets\/[\w-]+\.(css|js|svg|png))$/);
    if (file.type === 'asset' && file.fileName === 'index.html') {
      const html = String(file.source);
      assert.match(html, /rel="icon" type="image\/svg\+xml" sizes="any" href="[^"]+\.svg"/);
      for (const [rel, size] of [
        ['icon', 512],
        ['apple-touch-icon', 180],
      ] as const) {
        const tag = html.match(new RegExp(`<link rel="${rel}"[^>]*sizes="${size}x${size}"[^>]*>`))?.[0];
        const href = tag?.match(/href="\.\/([^"]+\.png)"/)?.[1];
        const icon: (typeof result.output)[number] | undefined = result.output.find(
          (entry) => entry.fileName === href,
        );
        assert.ok(icon?.type === 'asset', rel);
        const bytes: Buffer = Buffer.from(icon.source);
        assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
        assert.equal(bytes.readUInt32BE(16), size);
        assert.equal(bytes.readUInt32BE(20), size);
      }
      for (const [, link] of String(file.source).matchAll(/(?:href|src)="([^"]+)"/g)) {
        assert.ok(link.startsWith('./') && files.includes(link.slice(2)), link);
      }
    }
  }
});

test('public files exclude home paths, local profiles and environment files', () => {
  // Include untracked files so the check works before the first commit.
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\0')
    .filter(Boolean);
  assert.ok(paths.includes('index.html'));
  for (const name of paths) {
    assert.doesNotMatch(name, /(^|\/)(\.env(\.|$)|(?:data|profiles|exports|backups)\/)|\.(key|pem)$/i);
    const full = path.join(root, name);
    if (!fs.existsSync(full)) continue;
    const content = fs.readFileSync(full, 'utf8');
    assert.doesNotMatch(content, /\/(Users|home)\/[^/]+\/|[A-Z]:\\Users\\/i, name);
    if (!name.endsWith('.md')) continue;
    for (const [, link] of content.matchAll(/\]\(([^)#]+)\)/g)) {
      if (link === 'https://rahul2999.github.io/planets/') continue;
      assert.ok(fs.existsSync(path.resolve(path.dirname(full), link)), name + ' → ' + link);
    }
  }
});
