import { expect, test } from 'vitest';
import { defaults, sky, validSettings } from '../../../src/astrology/sky';
import { dasha } from '../../../src/astrology/timing';
import { calendar } from '../../../src/astrology/calendar';
const site = { name: 'Test', zone: 'UTC', lat: 10, lon: 80 };
test('custom epoch and Spica settings use the same sky and different origins', () => {
  const date = Date.UTC(2000, 0, 1, 12);
  const a = sky(date, site, { ...defaults, zodiac: 'True Chitra' });
  expect(a.offset).toBeCloseTo(23.84, 1);
  const b = sky(date, site, { ...defaults, zodiac: 'Custom', custom: 15 });
  expect(b.offset).toBeCloseTo(15, 2);
  expect(a.longitudes[1] + a.offset).toBeCloseTo(b.longitudes[1] + b.offset);
  for (const input of [
    { zodiac: 'Custom' },
    { custom: 181 },
    { houses: 'unknown' },
    { year: 0 },
    { month: 'bad' },
  ])
    expect(validSettings({ ...defaults, ...input })).toBe(false);
});
test('lunar months diverge after full moon and the Dasha clock scales', () => {
  const date = Date.UTC(2024, 3, 1, 12);
  expect(calendar(date, site, defaults).month).toBe('Phalguna');
  expect(calendar(date, site, { ...defaults, month: 'Purnimanta' }).month).toBe('Chaitra');
  expect(dasha(0, 0, 360)[0].end).toBe(7 * 360 * 86400000);
});

test('parallax, geometric positions and solar horizon choices are distinct', async () => {
  const { spatial, cleanSettings, luminaries } = await import('../../../src/astrology/sky');
  const t = Date.UTC(2000, 0, 1, 12);
  const a = sky(t, site, { ...defaults, zodiac: 'Tropical' });
  expect(a.offset).toBe(0);
  const b = sky(t, site, { ...a.settings, topocentric: true });
  expect(Math.abs(a.longitudes[1] - b.longitudes[1])).toBeGreaterThan(0.01);
  expect(luminaries(t, b.settings)[1]).toBeCloseTo(b.longitudes[1]);
  expect(cleanSettings(b.settings)).not.toHaveProperty('observer');
  const c = sky(t, site, { ...b.settings, geometric: true });
  expect(c.longitudes[0]).not.toBeCloseTo(b.longitudes[0], 4);
  const rows = spatial(c);
  expect(rows).toHaveLength(10);
  expect(rows[0].longitude).toBeCloseTo(c.longitudes[0]);
  expect(rows[1].au).toBeLessThan(0.003);
  const rises = (['Apparent tip', 'True tip', 'True center'] as const).map(
    (rise) => calendar(t, site, { ...defaults, rise }).times.Sunrise ?? 0,
  );
  expect(rises[0]).toBeLessThan(rises[1]);
  expect(rises[1]).toBeLessThan(rises[2]);
});

test('approximate Deva-datta advances like the corresponding custom epoch', () => {
  for (const y of [1900, 2000, 2100]) {
    const t = Date.UTC(y, 0, 1, 12);
    const preset = sky(t, site, { ...defaults, zodiac: 'Deva-datta (approx.)' });
    expect(validSettings(preset.settings)).toBe(true);
    expect(preset.longitudes).toEqual(
      sky(t, site, { ...defaults, zodiac: 'Custom', custom: 23.65 }).longitudes,
    );
  }
});

test('Giri Deva-datta subtracts 22 minutes and 37 seconds at every epoch', () => {
  for (const y of [1900, 2000, 2026, 2100]) {
    const at = Date.UTC(y, 0, 1, 12);
    const a = sky(at, site, defaults),
      b = sky(at, site, { ...defaults, zodiac: 'Deva-datta' });
    expect(validSettings(b.settings)).toBe(true);
    expect((a.offset - b.offset) * 3600).toBeCloseTo(1357, 7);
    expect(((b.asc - a.asc + 360) % 360) * 3600).toBeCloseTo(1357, 6);
    for (const [i, x] of b.longitudes.entries())
      expect(((x - a.longitudes[i] + 360) % 360) * 3600).toBeCloseTo(1357, 6);
  }
});
