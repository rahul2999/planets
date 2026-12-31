import { house, signOf } from '../../astrology/placements';
import { children, dasha } from '../../astrology/timing';
import { day, lords, type Sky } from '../../astrology/sky';
import { strengthReading, type Strength } from '../reading/scoreReadings';
import type { placements } from './placements';

export type Placement = ReturnType<typeof placements>[number];
type Clues = { support: string[]; friction: string[] };

export function tone({ support, friction }: Clues) {
  if (support.length && friction.length) return 'Mixed';
  if (support.length) return 'Supportive';
  if (friction.length) return 'Challenging';
  return 'No clear lean';
}

function signClues(p: Placement, label: string): Clues {
  const support: string[] = [],
    friction: string[] = [];
  if (p.status === 'Exalted' || p.status === 'Own sign')
    support.push(label + (p.status === 'Exalted' ? ' is exalted.' : ' occupies its own sign.'));
  if (p.status === 'Debilitated') {
    friction.push(label + ' is debilitated.');
    if (p.relief) support.push('An angular sign ruler may soften the debilitation of ' + p.name + '.');
  }
  if (p.combustion) friction.push(label + ' is combust, close to the Sun.');
  return { support, friction };
}

// These are qualitative prompts. Strength and repeat appearances do not vote.
export function lordReadings(data: Sky, rows: Placement[]) {
  return rows.map((p) => {
    const node = p.i >= 7;
    const ruler = rows[lords[p.sign]];
    const clues = node
      ? signClues(ruler, ruler.name + ' (sign ruler of ' + p.name + ')')
      : signClues(p, p.name);
    if ([1, 4, 5, 7, 9, 10, 11].includes(p.home))
      clues.support.push(
        p.name +
          ' occupies H' +
          p.home +
          ', ' +
          ([5, 9].includes(p.home)
            ? 'a trine.'
            : p.home === 11
              ? 'the house of gains.'
              : 'an angular house.'),
      );
    if ([6, 8, 12].includes(p.home))
      clues.friction.push(p.name + ' occupies H' + p.home + ', a traditional house of difficulty.');
    const rules = lords
      .flatMap((lord, sign) => (lord === p.i ? [house(sign, signOf(data.asc))] : []))
      .sort((a, b) => a - b);
    return { ...p, ...clues, rules, dispositor: node ? ruler.name : undefined, tone: tone(clues) };
  });
}

export type LordReading = ReturnType<typeof lordReadings>[number];

// Explain capacity against the individual lord's existing indications.
// This does not change the pair's support or pressure conditions.
export function periodStrength(lord: LordReading, strength?: Strength) {
  if (!strength || lord.i >= 7) return strengthReading(lord.i, strength);
  const strong = strength.total >= strength.minimum;
  const theme = lord.theme.toLowerCase();
  switch (lord.tone) {
    case 'Challenging':
      return strong
        ? 'The pressure around ' + theme + ' may feel more pronounced. A high score does not cancel it.'
        : 'With less capacity to manage pressure around ' + theme + ', allow time to work through setbacks.';
    case 'Supportive':
      return strong
        ? 'This supports putting ' + theme + ' into practice when an opportunity arises.'
        : 'The opportunity remains, but using ' + theme + ' may take extra practice or help.';
    case 'Mixed':
      return strong
        ? 'Both the promise and the strain around ' + theme + ' may stand out. Watch which one shows up.'
        : 'With mixed indications, start small and build up ' + theme + ' gradually.';
    default:
      return strengthReading(lord.i, strength);
  }
}

export function pairReading(major: LordReading, minor: LordReading) {
  const distance = house(minor.sign, major.sign);
  const link = minor.name + ' is ' + distance + ' signs from ' + major.name + ' counting inclusively.';
  const same = major.i === minor.i;
  const support = [...major.support, ...(same ? [] : minor.support)];
  const friction = [...major.friction, ...(same ? [] : minor.friction)];
  if ([5, 9].includes(distance)) support.push(link + ' The trine supports cooperation.');
  if ([6, 8, 12].includes(distance)) friction.push(link + ' This spacing suggests competing priorities.');
  return { major, minor, same, distance, support, friction, tone: tone({ support, friction }) };
}

// Subdivide the original Mahadasha before clipping it to the reading window.
export function outlookPeriods(data: Sky) {
  const year = data.settings.year ?? 365.25;
  const end = data.at + 120 * year * day;
  return dasha(data.at, data.longitudes[1], year).flatMap((major) =>
    children(major).flatMap((minor, i) => {
      const from = Math.max(data.at, Math.ceil(minor.start));
      const to = Math.min(end, Math.ceil(i === 8 ? major.end : minor.end));
      return from < to
        ? [
            {
              from,
              to,
              major: major.lord,
              minor: minor.lord,
              majorStart: Math.max(data.at, Math.ceil(major.start)),
              majorEnd: Math.min(end, Math.ceil(major.end)),
            },
          ]
        : [];
    }),
  );
}
