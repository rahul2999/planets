import { expect, test } from 'vitest';
import { loadAppearance, standard, key } from '../../../src/app/appearance';
import { inMemory } from '../../../src/app/session';
test('reject malformed colors, text sizes and inherited names in restored preferences', () => {
  const s = inMemory();
  s.setItem(key, '{');
  expect(loadAppearance(s)).toEqual(standard);
  s.setItem(
    key,
    JSON.stringify({
      scale: 1,
      spacing: 'Tight',
      tableFont: 'url(file)',
      stripes: 'false',
      theme: 1,
      language: 'toString',
      heading: 3,
      light: { ink: 'url(file)', Moon: '#fff555', custom: 'red' },
    }),
  );
  expect(loadAppearance(s)).toEqual({ ...standard, light: { Moon: '#fff555' } });
});

test('restore smaller text and existing sizes, rejecting values outside the controls', () => {
  const s = inMemory();
  for (const scale of [50, 55, 80, 85, 100, 125]) {
    s.setItem(key, JSON.stringify({ scale }));
    expect(loadAppearance(s).scale).toBe(scale);
  }
  for (const scale of [49, 126, '50', 55.5, null]) {
    s.setItem(key, JSON.stringify({ scale }));
    expect(loadAppearance(s).scale).toBe(standard.scale);
  }
});

test('older settings get the standard layout without losing saved preferences', () => {
  const store = inMemory();
  const saved = { scale: 85, language: 'Hindi', light: { Sun: '#aa6633' }, heading: 'Example' };
  store.setItem(key, JSON.stringify(saved));
  expect(loadAppearance(store)).toEqual({ ...standard, ...saved });
  const updated = { ...saved, theme: 'Dark', spacing: 'Compact', stripes: true, tableFont: 'Mono' };
  store.setItem(key, JSON.stringify(updated));
  expect(loadAppearance(store)).toEqual({ ...standard, ...updated });
});
