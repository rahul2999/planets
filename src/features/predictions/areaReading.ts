import { conditions } from '../../astrology/analysis';
import { signOf } from '../../astrology/placements';
import { lords, type Sky } from '../../astrology/sky';
import { lordReadings, outlookPeriods, pairReading, type Placement } from './outlook';

export const topics = [
  'Self',
  'Family',
  'Skills',
  'Home',
  'Creativity',
  'Routine',
  'Partnerships',
  'Change',
  'Study',
  'Work',
  'Friends',
  'Rest',
];
export const questions = [
  'What first impression would you like to give in a new setting?',
  'What does each person in your family mean by security?',
  'Which skill would benefit from short, regular practice?',
  'What change to your space would make it easier to unwind?',
  'Which idea would you enjoy developing without needing an audience?',
  'Which recurring obligation could you simplify or share?',
  'Where would a clearer agreement help both people?',
  'What assumptions about a shared responsibility are worth revisiting?',
  'What would you like to learn from someone with a different perspective?',
  'Which part of your work would you like others to recognise?',
  'Who shares your goal, and what could you do together?',
  'What could you put aside to make room for uninterrupted rest?',
];

export function areaReading(data: Sky, rows: Placement[], home: number, at: number) {
  const sign = (signOf(data.asc) + home - 1) % 12;
  const ruler = rows[lords[sign]];
  const bodies = conditions(data);
  const links = rows.map((p) => {
    const reasons: string[] = [];
    if (p === ruler) reasons.push('rules');
    if (p.home === home) reasons.push('occupies');
    if (bodies[p.i]?.aspects.includes(home)) reasons.push('aspects');
    return reasons.length ? p.name + ' ' + reasons.join(' and ') + ' H' + home : '';
  });
  const list = outlookPeriods(data);
  const selected = list.findIndex((r) => r.from <= at && at < r.to);
  const index = Math.max(selected, 0);
  const readings = lordReadings(data, rows);
  function describe(r: (typeof list)[number]) {
    const pair = pairReading(readings[r.major], readings[r.minor]);
    const evidence = [...new Set([links[r.major], links[r.minor]].filter(Boolean))];
    return { ...r, pair, evidence };
  }
  const current = describe(list[index]);
  // A continuing major connection alone should not repeat in every future row.
  const upcoming = list
    .slice(index + 1)
    .filter((r, i) => links[r.minor] || (r.major !== list[index + i].major && links[r.major]))
    .slice(0, 3)
    .map(describe);
  return {
    sign,
    ruler,
    links: links.filter(Boolean),
    current,
    upcoming,
    at: selected < 0 ? data.at : at,
    atBirth: selected < 0,
  };
}
