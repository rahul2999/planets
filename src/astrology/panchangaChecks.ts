import { kaliDays, makaranda, type Bija, type MandaMethod } from './makaranda';
import { difference, planets } from './sky';
import { traditionalEnd } from './traditionalCalendar';

// Darbhanga University Panchang, Magha Shukla 2025. End-of-day IST.
// Transcribed from the printed sign, degree, minute and second columns.
// Keep only the legible rows. Each tuple begins with the Planets body index.
const printed = [
  [0, 9, 16, 43, 6],
  [2, 2, 27, 9, 20],
  [3, 9, 14, 30, 23],
  [4, 1, 17, 38, 52],
  [5, 11, 0, 20, 4],
  [6, 10, 20, 20, 9],
  [8, 5, 7, 57, 17],
];

export function darbhangaPositions(method: MandaMethod, bija: Bija) {
  const ms = Date.parse('2025-01-31T00:00:00+05:30');
  const chart = makaranda(kaliDays(ms), method, bija);
  return printed.map(([body, sign, degrees, minutes, seconds]) => {
    const reference = 30 * sign + degrees + minutes / 60 + seconds / 3600;
    const computed = chart.longitudes[body];
    return { name: planets[body], reference, computed, offset: difference(computed, reference) * 60 };
  });
}

// Each line uses the stated sunrise. A ghati is 24 minutes and a pala is 24 seconds.
const dates = [
  ['2025-01-30', '06:37', 'Shukla Pratipada', '17:31', 'Shravana', 4, 55],
  ['2025-01-31', '06:36', 'Shukla Dwitiya', '16:00', 'Dhanishtha', 3, 6],
  ['2026-07-30', '05:20', 'Krishna Pratipada', '20:40', 'Shravana', 32, 1],
  ['2026-07-31', '05:20', 'Krishna Dwitiya', '21:24', 'Dhanishtha', 35, 33],
  ['2026-09-12', '05:50', 'Shukla Pratipada', '07:50', 'Uttara Phalguni', 20, 58],
] as const;

export function almanacEndings(method: MandaMethod, bija: Bija) {
  return dates.flatMap(([date, rise, tithi, at, star, ghati, pala]) => {
    const time = (clock: string) => Date.parse(date + 'T' + clock + ':00+05:30');
    const sunrise = time(rise);
    const starEnd = sunrise + (ghati * 60 + pala) * 24000;
    return (
      [
        ['Tithi', tithi, time(at)],
        ['Nakshatra', star, starEnd],
      ] as const
    ).map(([key, expected, reference]) => {
      const { name, end } = traditionalEnd(sunrise, key, method, bija);
      return {
        date,
        key,
        expected,
        reference,
        name,
        end,
        offset: name === expected ? (end - reference) / 60000 : null,
      };
    });
  });
}
