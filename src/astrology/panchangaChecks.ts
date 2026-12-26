import type { Bija, MandaMethod } from './makaranda';
import { day } from './sky';
import {
  compareEnding,
  comparePosition,
  printedEnding,
  printedInstant,
  printedLongitude,
  type PrintedTime,
  type Part,
} from './printedEntry';

// Darbhanga University Panchang, Magha Shukla 2025. End-of-day IST.
// Transcribed from the printed sign, degree, minute and second columns.
// Keep only the legible rows. Each tuple begins with the Planets body index.
export const printedPositions = [
  [0, 9, 16, 43, 6],
  [2, 2, 27, 9, 20],
  [3, 9, 14, 30, 23],
  [4, 1, 17, 38, 52],
  [5, 11, 0, 20, 4],
  [6, 10, 20, 20, 9],
  [8, 5, 7, 57, 17],
];

export function darbhangaPositions(method: MandaMethod, bija: Bija) {
  const midnight = printedInstant('2025-01-30', '00:00');
  if (midnight === undefined) throw new Error('Invalid printed date');
  return printedPositions.map(([body, sign, degrees, minutes, seconds]) => {
    const reference = printedLongitude(sign, degrees, minutes, seconds);
    if (reference === undefined) throw new Error('Invalid printed position');
    return comparePosition(midnight + day, body, reference, method, bija);
  });
}

// Darbhanga University Panchang, Magha Shukla 2025, then Maithili Panchang,
// Patna 2026–27, pp. 6 and 9. Preserve the printed clock or ghati/pala pair.
export const printedDays: { date: string; rise: string; events: [Part, string, PrintedTime][] }[] = [
  {
    date: '2025-01-30',
    rise: '06:37',
    events: [
      ['Tithi', 'Shukla Pratipada', { clock: '17:31' }],
      ['Nakshatra', 'Shravana', { ghati: 4, pala: 55 }],
      ['Yoga', 'Vyatipata', { ghati: 34, pala: 24 }],
      ['Karana', 'Bava', { ghati: 27, pala: 16 }],
    ],
  },
  {
    date: '2025-01-31',
    rise: '06:36',
    events: [
      ['Tithi', 'Shukla Dwitiya', { clock: '16:00' }],
      ['Nakshatra', 'Dhanishtha', { ghati: 3, pala: 6 }],
    ],
  },
  {
    date: '2025-02-05',
    rise: '06:33',
    events: [
      ['Tithi', 'Shukla Ashtami', { clock: '02:48', nextDay: true }],
      ['Nakshatra', 'Bharani', { ghati: 40, pala: 56 }],
      ['Yoga', 'Shukla', { ghati: 42, pala: 59 }],
      ['Karana', 'Vishti', { ghati: 23, pala: 29 }],
    ],
  },
  {
    date: '2026-07-30',
    rise: '05:20',
    events: [
      ['Tithi', 'Krishna Pratipada', { clock: '20:40' }],
      ['Nakshatra', 'Shravana', { ghati: 32, pala: 1 }],
    ],
  },
  {
    date: '2026-07-31',
    rise: '05:20',
    events: [
      ['Tithi', 'Krishna Dwitiya', { clock: '21:24' }],
      ['Nakshatra', 'Dhanishtha', { ghati: 35, pala: 33 }],
    ],
  },
  {
    date: '2026-09-12',
    rise: '05:50',
    events: [
      ['Tithi', 'Shukla Pratipada', { clock: '07:50' }],
      ['Nakshatra', 'Uttara Phalguni', { ghati: 20, pala: 58 }],
    ],
  },
];

export function almanacEndings(method: MandaMethod, bija: Bija) {
  return printedDays.flatMap(({ date, rise, events }) =>
    events.map(([key, expected, time]) => {
      const entry = printedEnding(date, rise, time);
      if (!entry) throw new Error('Invalid printed ending');
      return { date, rise, time, ...compareEnding(entry, key, expected, method, bija) };
    }),
  );
}
