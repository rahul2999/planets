'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const assets = ['index.html', 'app.js', 'chart.js', 'style.css'];

function build(destination) {
  const files = [...assets, 'LICENSE'];
  fs.mkdirSync(destination, { recursive: true });
  const extra = fs.readdirSync(destination).filter(name => !files.includes(name));
  if (extra.length) throw new Error('Unexpected files in site output: ' + extra.join(', '));

  for (const name of files) {
    const source = path.join(root, name === 'LICENSE' ? '' : 'src', name);
    const target = path.join(destination, name);
    if (!fs.lstatSync(source).isFile() || fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error('Expected a regular file for ' + name);
    }
    fs.copyFileSync(source, target);
  }
}

if (require.main === module) build(path.join(root, 'site'));
module.exports = build;
