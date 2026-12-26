import { bijaOptions, kaliDays, makaranda, type Bija, type MandaMethod } from './makaranda';
import { day, difference, planets } from './sky';
import { traditionalEnd } from './traditionalCalendar';

export const parts = ['Tithi', 'Nakshatra', 'Yoga', 'Karana'] as const;
export type Part = (typeof parts)[number];
export type PrintedTime = { clock: string; nextDay?: boolean } | { ghati: number; pala: number };

// An explicit +05:30 is the printed convention, independent of the viewer's
// time zone and of historical changes in the civil time of a particular city.
const ist = 330 * 60000;
export function printedInstant(date: string, clock: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1900-01-01' || date > '2100-12-31') return;
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(clock)) return;
  const ms = Date.parse(date + 'T' + clock + '+05:30');
  if (Number.isFinite(ms) && new Date(ms + ist).toISOString().slice(0, 10) === date) return ms;
}

export function printedClock(ms: number, date: string) {
  const iso = new Date(ms + ist).toISOString();
  const days = (Date.parse(iso.slice(0, 10)) - Date.parse(date)) / day;
  return iso.slice(11, 19) + (days ? ' +' + days : '');
}

function within(value: number, limit: number) {
  return Number.isInteger(value) && value >= 0 && value < limit;
}

export function printedEnding(date: string, rise: string, time: PrintedTime) {
  const sunrise = printedInstant(date, rise);
  if (sunrise === undefined) return;
  let reference: number;
  if ('clock' in time) {
    const at = printedInstant(date, time.clock);
    if (at === undefined) return;
    reference = at + (time.nextDay ? day : 0);
  } else {
    if (!within(time.ghati, 120) || !within(time.pala, 60)) return;
    // A pala is 24 seconds. A long limb can persist past the next sunrise.
    reference = sunrise + (time.ghati * 60 + time.pala) * 24000;
  }
  if (reference < sunrise || reference >= sunrise + 2 * day) return;
  return { sunrise, reference };
}

export function compareEnding(
  entry: { sunrise: number; reference: number },
  key: Part,
  expected: string,
  method: MandaMethod,
  bija: Bija,
) {
  const { name, end } = traditionalEnd(entry.sunrise, key, method, bija);
  return {
    key,
    expected,
    reference: entry.reference,
    name,
    end,
    offset: name === expected ? (end - entry.reference) / 60000 : null,
  };
}

export function printedLongitude(sign: number, degrees: number, minutes: number, seconds: number) {
  if (within(sign, 12) && within(degrees, 30) && within(minutes, 60) && within(seconds, 60))
    return 30 * sign + degrees + minutes / 60 + seconds / 3600;
}

// Only show combinations that can change the requested quantity. Mercury's
// alternative sign has no effect on any other body or on a Panchanga ending.
export function distinctCorrections(body?: string) {
  const nodes = body === 'Rahu' || body === 'Ketu';
  const sameBija = body === 'Sun' || body === 'Mars';
  const methods: MandaMethod[] = nodes ? ['Tables'] : ['Tables', 'Epicycles'];
  const options = bijaOptions.slice(0, sameBija ? 1 : body === 'Mercury' ? 3 : 2);
  return methods.flatMap((method) =>
    options.map((bija) => {
      const label = [nodes ? '' : method, sameBija ? '' : bija].filter(Boolean).join(' · ');
      return { method, bija, label };
    }),
  );
}

export function comparePosition(
  at: number,
  body: number,
  reference: number,
  method: MandaMethod,
  bija: Bija,
) {
  const computed = makaranda(kaliDays(at), method, bija).longitudes[body];
  return { name: planets[body], reference, computed, offset: difference(computed, reference) * 60 };
}
