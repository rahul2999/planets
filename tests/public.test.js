'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const build = require('../scripts/build');

const root = path.resolve(__dirname, '..');

test('the Pages bundle contains only the app and license, with local asset links', t => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'planets-'));
  t.after(() => fs.rmSync(site, { recursive: true, force: true }));
  build(site);
  build(site);
  const files = fs.readdirSync(site).sort();
  assert.deepEqual(files, ['LICENSE', 'app.js', 'chart.js', 'index.html', 'style.css']);
  for (const file of files) {
    const content = fs.readFileSync(path.join(site, file), 'utf8');
    assert.doesNotMatch(content, /https?:|\/\/\w|@import|\bfetch\s*\(/i);
    for (const [, link] of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.ok(files.includes(link), link);
    }
  }
  fs.writeFileSync(path.join(site, 'private.txt'), 'synthetic');
  assert.throws(() => build(site), /Unexpected files/);
});

test('public files exclude home paths, local profiles and environment files', () => {
  // Include untracked files so the check works before the first commit.
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  assert.ok(paths.includes('src/index.html'));
  for (const name of paths) {
    assert.doesNotMatch(name, /(^|\/)(\.env(\.|$)|(?:data|profiles|exports|backups)\/)|\.(key|pem)$/i);
    const full = path.join(root, name);
    if (!fs.existsSync(full)) continue;
    const content = fs.readFileSync(full, 'utf8');
    assert.doesNotMatch(content, /\/(Users|home)\/[^/]+\/|[A-Z]:\\Users\\/i, name);
    if (!name.endsWith('.md')) continue;
    for (const [, link] of content.matchAll(/\]\(([^)#]+)\)/g)) {
      assert.ok(fs.existsSync(path.resolve(path.dirname(full), link)), name + ' → ' + link);
    }
  }
});
