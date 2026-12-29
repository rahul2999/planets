import { SearchMoonPhase } from 'astronomy-engine';
import { calendar } from './calendar';
import { planets, type Sky } from './sky';
import { runningPeriods } from './timing';

export function upcomingPhases(now: number) {
  return [0, 180]
    .flatMap((angle) => {
      const event = SearchMoonPhase(angle, new Date(now), 32);
      return event ? [{ name: angle === 0 ? 'New Moon' : 'Full Moon', at: +event.date }] : [];
    })
    .sort((a, b) => a.at - b.at);
}

export function dailyPins(s: Sky, now: number) {
  const { times, periods } = calendar(now, s.site, s.settings);
  return {
    sunrise: times.Sunrise,
    sunset: times.Sunset,
    rahu: periods.find(([name]) => name === 'Rahu Kalam'),
  };
}

export function periodPins(s: Sky, now: number) {
  const pair = runningPeriods(s, now);
  if (!pair) return [];
  return [pair.major, pair.minor].map((p, i) => ({
    name: (i ? 'Antardasha' : 'Mahadasha') + ' · ' + planets[p.lord],
    end: p.end,
  }));
}
