import { expect, test } from 'vitest';
import { combinations } from '../../../src/astrology/analysis';
import { groupOf } from '../../../src/astrology/rules';
import { sky } from '../../../src/astrology/sky';
import { interpretations } from '../../../src/features/reading/interpretations';

test('each Yoga and Dosha has its own balanced reading, separate from its rule', () => {
  const rules = combinations(sky(0, { lat: 0, lon: 0, zone: 'UTC', name: 'Test' }));
  expect(Object.keys(interpretations).sort()).toEqual(rules.map(([name]) => name).sort());
  const text = new Set<string>();
  for (const [name, , definition, participants] of rules) {
    expect(!!participants).toBe(groupOf(name) !== 'Dosha checks');
    const { benefit, challenge } = interpretations[name];
    for (const sentence of [benefit, challenge]) {
      expect(sentence.trim()).not.toBe('');
      expect(sentence).not.toBe(definition);
      expect(text.has(sentence)).toBe(false);
      text.add(sentence);
    }
  }
});
