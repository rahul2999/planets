import { expect, test } from 'vitest';
import {
  divisions,
  initial,
  isLayout,
  options,
  placements,
  preset,
  presets,
  reorder,
} from '../../../src/features/charts/layout';

test('all presets use unique charts and start with Rashi', () => {
  expect(initial().current.charts.map((c) => c.division)).toEqual(['D1', 'D9']);
  for (const name of Object.keys(presets)) {
    const layout = preset(name);
    expect(layout.charts[0].division).toBe('D1');
    expect(isLayout(layout)).toBe(true);
    expect(isLayout({ ...layout, charts: layout.charts.concat(layout.charts) })).toBe(false);
  }
});

test('reordering leaves the preset alone and keeps invalid moves out', () => {
  const list = presets.Career;
  expect(reorder(list, 2, 0)).toEqual(['D9', 'D1', 'D10']);
  expect(reorder(list, 0, -1)).toBe(list);
  expect(list).toEqual(['D1', 'D10', 'D9']);
});

test('every sample assigns all nine bodies to valid whole-sign houses', () => {
  for (const id of options) {
    const bodies = placements(id);
    expect(bodies).toHaveLength(9);
    for (const body of bodies) expect((body.house - 1 + divisions[id][1]) % 12).toBe(body.index);
  }
  expect(placements('Moon')[1].house).toBe(1);
});

test('named layouts can reorder panels and reject duplicates', async () => {
  const { layoutPanels } = await import('../../../src/features/charts/layout');
  expect(layoutPanels(preset('Timing'))).toEqual(['Dashas', 'Transits']);
  expect(isLayout({ ...preset('Career'), panels: ['Transits', 'Transits'] })).toBe(false);
  expect(isLayout({ ...preset('Career'), panels: ['Strengths', 'Positions'] })).toBe(true);
});
