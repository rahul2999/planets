import { validSettings, type Settings } from '../../astrology/sky';
import { resolveWall, validPlace } from '../../locations/time';
import { localDate, type Place } from '../../locations/places';

export const precisions = ['Exact', 'Approximate', 'Time range', 'Unknown'] as const;
export interface LifeEvent {
  date: string;
  time?: string;
  zone?: string;
  site?: Place;
  fold?: 'first' | 'second';
  note: string;
}
export function eventTimes(e: LifeEvent, fallback: string) {
  return resolveWall(e.date, e.time ?? '12:00', e.zone ?? e.site?.zone ?? fallback);
}
export function eventInstant(e: LifeEvent, fallback: string) {
  return eventTimes(e, fallback)[e.fold === 'second' ? 1 : 0];
}
function validEventTime(e: LifeEvent, fallback: string) {
  const times = eventTimes(e, fallback);
  return times.length === 2 ? !!e.fold : times.length === 1 && e.fold !== 'second';
}
export interface Birth {
  tags?: string;
  folder?: string;
  favourite?: boolean;
  events?: LifeEvent[];
  settings?: Settings;
  site?: Place;
  fold?: 'first' | 'second';
  name: string;
  date: string;
  time: string;
  end: string;
  precision: (typeof precisions)[number];
  place: string;
  notes: string;
}

export const blank: Birth = {
  name: '',
  date: '',
  time: '',
  end: '',
  place: '',
  notes: '',
  precision: 'Exact',
};

export function validBirth(data: unknown): data is Birth {
  if (!data || typeof data !== 'object') return false;
  const value = data as Birth;
  if (!Object.keys(blank).every((k) => typeof value[k as keyof Birth] === 'string')) return false;
  const clock = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
  const date = new Date(value.date);
  return (
    /^\d{4}-\d\d-\d\d$/.test(value.date) &&
    Number.isFinite(date.getTime()) &&
    date.getUTCFullYear() >= 1900 &&
    date.getUTCFullYear() <= 2100 &&
    date.toISOString().slice(0, 10) === value.date &&
    (value.site === undefined || (validPlace(value.site) && value.site.name === value.place)) &&
    (value.settings === undefined || validSettings(value.settings)) &&
    (value.fold === undefined || value.fold === 'first' || value.fold === 'second') &&
    precisions.includes(value.precision) &&
    (value.precision === 'Unknown' ? !value.time : clock.test(value.time)) &&
    (value.precision === 'Time range'
      ? clock.test(value.end) && value.end.padEnd(8, ':00') > value.time.padEnd(8, ':00')
      : !value.end) &&
    (value.tags === undefined || (typeof value.tags === 'string' && value.tags.length <= 240)) &&
    (value.folder === undefined || (typeof value.folder === 'string' && value.folder.length <= 64)) &&
    (value.favourite === undefined || typeof value.favourite === 'boolean') &&
    (value.events === undefined ||
      (Array.isArray(value.events) &&
        value.events.length <= 200 &&
        value.events.every(
          (e) =>
            e &&
            typeof e.date === 'string' &&
            e.date >= '1900-01-01' &&
            e.date <= '2100-12-31' &&
            /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
            Number.isFinite(Date.parse(e.date)) &&
            new Date(e.date).toISOString().slice(0, 10) === e.date &&
            (e.site === undefined || validPlace(e.site)) &&
            (e.zone === undefined ||
              (typeof e.zone === 'string' && validPlace({ name: 'Zone', lat: 0, lon: 0, zone: e.zone }))) &&
            (e.fold === undefined || e.fold === 'first' || e.fold === 'second') &&
            (e.time === undefined
              ? e.fold === undefined
              : typeof e.time === 'string' &&
                clock.test(e.time) &&
                validEventTime(e, value.site?.zone ?? 'UTC')) &&
            typeof e.note === 'string' &&
            e.note.length > 0 &&
            e.note.length <= 800,
        ))) &&
    value.name.length <= 80 &&
    value.notes.length <= 2000 &&
    value.place.trim().length > 0 &&
    value.place.length <= 150
  );
}

export function describeBirth(birth: Birth) {
  const date = new Date(birth.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const time = birth.time
    ? (birth.precision === 'Approximate' ? '~' : '') + birth.time + (birth.end ? '–' + birth.end : '')
    : 'Time unknown';
  return [date, time, birth.place].join(' · ');
}

// Save a reproducible snapshot in the chosen city's civil time. During a
// fall-back hour the same clock reading can identify two different charts.
export function skySnapshot(site: Place, instant = Date.now()): Birth {
  const at = Math.floor(instant / 1000) * 1000;
  const date = new Date(localDate(new Date(at), site.zone)).toISOString().slice(0, 10);
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.zone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(at);
  const choices = resolveWall(date, time, site.zone);
  const fold = choices.length > 1 ? (at === choices[0] ? 'first' : 'second') : undefined;
  return { ...blank, date, time, fold, name: 'Sky snapshot', place: site.name, site };
}
