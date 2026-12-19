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
      language: 'toString',
      heading: 3,
      light: { ink: 'url(file)', Moon: '#fff555', custom: 'red' },
    }),
  );
  expect(loadAppearance(s)).toEqual({ ...standard, light: { Moon: '#fff555' } });
});
