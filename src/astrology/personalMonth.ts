import { NextGlobalSolarEclipse, NextLunarEclipse } from 'astronomy-engine';
import { dateISO } from './calendar';
import { day, planets, sky, type Sky } from './sky';
import { bindus } from './analysis';
import { moving } from './gochar';
import { children, dasha } from './timing';
import { searchTransits, eclipsePeaks } from './transits';
import { localDate } from '../locations/places';
import { resolveWall } from '../locations/time';

export interface MonthRequest {
  data: Sky;
  month: string;
  zone: string;
}
export type MonthEvent = { at: number; label: string; group: string };
export function personalMonth({ data, month, zone }: MonthRequest) {
  const first = Date.parse(month + '-01T00:00:00Z');
  const [year, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const start = first - day;
  const end = first + (count + 1) * day;
  const events = new Map<string, MonthEvent[]>();
  function add(at: number, group: string, label: string) {
    if (at < start || at >= end) return;
    const date = dateISO(localDate(new Date(at), zone));
    if (!date.startsWith(month + '-')) return;
    const list = events.get(date) ?? [];
    list.push({ at, group, label });
    events.set(date, list);
  }
  // Pad both ends for all UTC offsets and group only after local conversion.
  for (const e of searchTransits({
    start,
    days: 34,
    settings: data.settings,
    natal: [...data.longitudes, data.asc],
  })) {
    const group =
      e.type === 'Sign' || e.type === 'Nakshatra' ? 'Ingress' : e.type === 'Natal contact' ? 'Natal' : e.type;
    add(e.at, group, e.body + ' · ' + e.label);
  }
  for (const [body, firstPeak] of eclipsePeaks(start)) {
    let peak = firstPeak;
    while (+peak.peak.date < end) {
      add(+peak.peak.date, 'Eclipse', body + ' eclipse · ' + peak.kind + ' · global peak');
      peak = body === 'Solar' ? NextGlobalSolarEclipse(peak.peak) : NextLunarEclipse(peak.peak);
    }
  }
  for (const major of dasha(data.at, data.longitudes[1], data.settings.year)) {
    if (major.end < start || major.start >= end) continue;
    for (const sub of children(major)) {
      if (sub.start < data.at) continue;
      const name = planets[major.lord];
      add(
        sub.start,
        'Dasha',
        sub.start === major.start
          ? name + ' Mahadasha and Antardasha'
          : name + ' · ' + planets[sub.lord] + ' Antardasha',
      );
    }
  }
  const matrix = bindus(data);
  return Array.from({ length: count }, (_, i) => {
    const date = dateISO(first + i * day);
    const noon = resolveWall(date, '12:00', zone)[0];
    const scores =
      noon === undefined
        ? []
        : moving(data, sky(noon, data.site, data.settings), matrix)
            .slice(0, 7)
            .map(({ bav, sav }) => ({ bav, sav }));
    return { date, noon, scores, events: (events.get(date) ?? []).sort((a, b) => a.at - b.at) };
  });
}
