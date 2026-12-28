import { test, expect } from 'vitest';
import { defaults, sky } from '../../../src/astrology/sky';
import { dignityMatrix, transpose } from '../../../src/astrology/vargaStudy';
import { vargas } from '../../../src/astrology/divisions';
const data = sky(0, { lat: 0, lon: 0, name: 'Test', zone: 'UTC' }, defaults);
test('D1 Gemini reads a D9 Aries Venus in house eleven, reverse changes reference only', () => {
  const s = { ...data, asc: 62, longitudes: [10, 33, 123, 234, 275, 1, 20, 50, 230] };
  const a = transpose(s, 'D9', 'D1'),
    b = transpose(s, 'D9', 'Amsha');
  expect(a.rows[6]).toMatchObject({ name: 'Venus', house: 11, sign: 0 });
  expect(a.rows[6].occupants).toContain('Sun');
  expect(b.origin).toBe(6);
  expect(b.rows[6].house).toBe(7);
  expect(b.chart.longitudes).toEqual(s.longitudes);
});
test('show standard vargas, preserve node limits and separate rulership from dignity', () => {
  const s = { ...data, longitudes: [10, 33, 123, 234, 275, 1, 20, 50, 230] };
  const rows = dignityMatrix(s, 'compound', true);
  expect(rows).toHaveLength(vargas.length);
  expect(rows[0].cells[0]).toMatchObject({ label: 'Exalted', lord: 'Mars' });
  expect(rows[0].cells[1].label).toBe('Moolatrikona');
  expect(rows[0].cells[7].label).toBe('Node');
  expect(rows.find((r) => r.id === 'D9')?.cells[5].ruler).toBe('Deva');
  expect(rows.find((r) => r.id === 'D144')?.cells[5].ruler).toBeUndefined();
});
