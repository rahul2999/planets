// Generate the public snapshot with the same TypeScript calculations used by the app.
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { parseCatalogue } = await vite.ssrLoadModule('/src/features/research/catalogue.ts');
  const { dataset } = await vite.ssrLoadModule('/src/features/research/dataset.ts');
  const json = await readFile('public/research/public-charts.json', 'utf8');
  const data = dataset(parseCatalogue(JSON.parse(json)));
  await writeFile('public/research/placements.json', JSON.stringify(data) + '\n');
  console.log('Generated placements for ' + data.records.length + ' public charts');
} finally {
  await vite.close();
}
