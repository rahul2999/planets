import { signs } from '../../astrology/chart';
import { house, signOf } from '../../astrology/placements';
import { longitudeAt, type Sky } from '../../astrology/sky';
import type { bindus } from '../../astrology/analysis';
import { houseThemes } from './houseThemes';

// These examples describe capacity. Dignity, house placement and the
// relationship between lords still determine the separate period label.
const expressions = [
  [
    'Taking charge may come readily. Leave room for others to lead.',
    'Taking charge may take practice. Start with one clear responsibility.',
  ],
  [
    'Emotional responses may be pronounced. Check whether a feeling is yours or someone else’s.',
    'It may take time to recognise what you need. A familiar routine may help.',
  ],
  [
    'Decisive action may come easily. Watch for impatience.',
    'Starting a task may take extra effort. Choose one manageable step.',
  ],
  [
    'Words may carry weight. Check how others understood them.',
    'An agreement may take more than one conversation. Confirm the details in writing.',
  ],
  [
    'Teaching or giving advice may come naturally. Leave room to revise your view.',
    'Guidance may take time to find. Compare advice with experience.',
  ],
  [
    'Bringing people together may come easily. Make space for honest disagreement.',
    'Finding common ground may take effort. Say what matters to each side.',
  ],
  [
    'Persistence can sustain a long project. Watch for rigid expectations.',
    'Keeping a long commitment may take more structure. Set smaller milestones.',
  ],
];

export type Strength = { total: number; minimum: number };
export function strengthReading(planet: number, strength?: Strength) {
  if (planet >= 7) return 'The nodes have no separate Shadbala. Consider the condition of the sign ruler.';
  if (!strength) return 'Shadbala is unavailable without local solar times.';
  return expressions[planet][strength.total >= strength.minimum ? 0 : 1];
}

export const bavMidpoint = 4;
export const savBenchmark = 28;

const transitThemes = [
  'taking on a visible role',
  'responding to changes in mood',
  'turning a decision into action',
  'reaching a clear agreement',
  'finding useful guidance',
  'finding common ground',
  'keeping a long-term commitment',
];

// Use unreduced points only. SAV already contains the individual BAV,
// so compare the two levels without adding them into a second score.
export function pointReading(planet: number, bav: number | undefined, sav: number) {
  const general =
    sav > savBenchmark ? 'more support' : sav < savBenchmark ? 'less support' : 'typical support';
  if (bav === undefined) return 'The sign shows ' + general + ' overall.';
  const theme = transitThemes[planet];
  const subject = theme[0].toUpperCase() + theme.slice(1);
  if (bav === bavMidpoint)
    return subject + ' has a mixed indication at the midpoint. The sign shows ' + general + ' overall.';
  const stronger = bav > bavMidpoint;
  if (sav === savBenchmark)
    return (
      subject +
      (stronger ? ' may come more easily' : ' may take extra effort') +
      ' in an otherwise typical sign.'
    );
  if (stronger && sav < savBenchmark)
    return 'There may be an opening for ' + theme + ' even where circumstances take effort.';
  if (!stronger && sav > savBenchmark)
    return 'The sign looks supportive overall, but ' + theme + ' may take extra work.';
  return stronger
    ? 'Both scores suggest that ' + theme + ' may come more easily.'
    : 'Both scores suggest allowing time for obstacles when ' + theme + '.';
}

export function signReading(sav: number, home: number) {
  const topic = houseThemes[home - 1].toLowerCase();
  if (sav === savBenchmark) return 'Typical support for ' + topic + '.';
  return sav > savBenchmark
    ? 'More support for ' + topic + '.'
    : 'More effort may be needed with ' + topic + '.';
}

// Locate the moving lord at the selected instant, then read the birth chart's
// points for that sign. The transit is a snapshot, not a period-long score.
export function lordTransit(data: Sky, at: number, planet: number, matrix: ReturnType<typeof bindus>) {
  const index = signOf(longitudeAt(at, planet, data.settings));
  const row = matrix[index];
  const bav = row.points[planet]?.length;
  const home = house(index, signOf(data.asc));
  return {
    sign: signs[index],
    home,
    topic: houseThemes[home - 1],
    bav,
    sav: row.total,
    reading: pointReading(planet, bav, row.total),
  };
}
