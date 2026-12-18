import type { Birth } from './birth';
import type { Place } from './places';

export function validPlace(value: unknown): value is Place {
  const p = value as Place;
  if (!p || typeof p.name !== 'string' || !p.name.trim() || p.name.length > 150 ||
      typeof p.zone !== 'string' || !p.zone || p.zone.length > 90 ||
      !Number.isFinite(p.lat) || Math.abs(p.lat) >= 90 || !Number.isFinite(p.lon) || Math.abs(p.lon) > 180) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: p.zone }); return true; }
  catch { return false; }
}

// Try offsets on both sides of any clock transition. Only keep instants that
// reproduce the exact wall time, including historical non-hour UTC offsets.
export function resolveWall(date: string, time: string, zone: string) {
  const wall = Date.parse(date + 'T' + time + 'Z');
  if (!Number.isFinite(wall)) return [];
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  function local(ms: number) {
    const p = Object.fromEntries(formatter.formatToParts(ms).map(v => [v.type, v.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  }
  const offsets = [-36, 0, 36].map(hours => {
    const at = wall + hours * 3600000;
    return local(at) - at;
  });
  return [...new Set(offsets)].map(offset => wall - offset)
    .filter(ms => local(ms) === wall).sort((a, b) => a - b);
}

export function utcLabel(date: string, time: string, at: number) {
  const delta = Date.parse(date + 'T' + time + 'Z') - at;
  return 'UTC' + (delta >= 0 ? '+' : '−') + new Date(Math.abs(delta)).toISOString().slice(11, delta % 60000 ? 19 : 16);
}

export function birthWindow(birth: Birth, site: Place) {
  if (!validPlace(site)) throw new Error('Check the coordinates and time zone.');
  if (+birth.date.slice(0, 4) < 1900 || +birth.date.slice(0, 4) > 2100) {
    throw new Error('Choose a birth year between 1900 and 2100.');
  }
  const unknown = birth.precision === 'Unknown';
  const resolve = (time: string) => {
    const choices = resolveWall(birth.date, time, site.zone);
    if (!choices.length) throw new Error('This local time was skipped by a clock change. Check the recorded time.');
    if (choices.length > 1 && !birth.fold) throw new Error('This time occurred twice. Choose the first or second occurrence.');
    return choices[birth.fold === 'second' ? choices.length - 1 : 0];
  };
  const start = resolve(unknown ? '00:00' : birth.time);
  const end = unknown ? resolve('23:59:59') : birth.end ? resolve(birth.end) : start;
  return { start, end };
}
