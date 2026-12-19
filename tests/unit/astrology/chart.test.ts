import { test } from 'vitest';
import assert from 'node:assert/strict';
import { locate, sample, rising } from '../../../src/astrology/chart';

test('signs change at exactly 30 degrees and wrap houses at the rising sign', () => {
  assert.deepEqual(locate(1799, 1), {
    sign: 'Aries',
    index: 0,
    position: '29° 59′',
    house: 12,
    angle: -1 / 60,
  });
  assert.deepEqual(locate(1800, 1), {
    sign: 'Taurus',
    index: 1,
    position: '0° 00′',
    house: 1,
    angle: 0,
  });
  assert.equal(locate(21599, 1).sign, 'Pisces');
  assert.equal(locate(0, 11).house, 2);
});

test('each rising sign assigns all twelve houses once in order', () => {
  for (let start = 0; start < 12; start++) {
    for (let offset = 0; offset < 12; offset++) {
      assert.equal(locate(((start + offset) % 12) * 1800, start).house, offset + 1);
    }
  }
});

test('invalid angles or rising signs are rejected', () => {
  for (const value of [NaN, -1, 1.5, 21600]) {
    assert.throws(() => locate(value, 0), RangeError);
    assert.throws(() => locate(0, value), RangeError);
  }
  assert.throws(() => locate(0, 12), RangeError);
});

test('the fictional chart has nine distinct entries and opposite lunar nodes', () => {
  assert.equal(rising, 1);
  assert.equal(sample.length, 9);
  assert.equal(new Set(sample.map((body) => body.name)).size, 9);
  const angle = (name: string) => {
    const match = sample.find((body) => body.name === name);
    if (!match) throw new Error('Missing sample body ' + name);
    return match.angle;
  };
  assert.equal(angle('Ketu') - angle('Rahu'), 180);
  for (const body of sample) assert.ok(body.prompt.endsWith('?'));
});
