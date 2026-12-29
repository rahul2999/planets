import { events } from './calendar';
import type { Bija, MandaMethod } from './makaranda';
import {
  compareEnding,
  comparePosition,
  printedInstant,
  printedEnding,
  printedLongitude,
  parts,
  type Part,
} from './printedEntry';
import { traditionalEnd } from './traditionalCalendar';

// Vinay Jha's profile identifies the print titles. These map to localities only.
// No print edition inherits the times from the online city tables.
export const editions = {
  Aaditya: { city: 'Kashi', publisher: 'Varanasi · Parasnath Ojha' },
  Aadityavaahini: { city: 'Jagannath Puri', publisher: 'Govardhana Math' },
  'Sanskrit Academy': { city: 'Patna', publisher: 'Bihar Rajya Sanskrit Academy' },
  Surya: { city: 'Raipur', publisher: 'Chhattisgarh · Murari Vajpeyi' },
  Prayaagraaja: { city: 'Prayagraj', publisher: 'Allahabad · Girija Shankar Shastri' },
  Parmaartha: { city: 'Mainpuri', publisher: 'Uttar Pradesh' },
  Paaraankusha: { city: 'Gaya', publisher: 'Bihar' },
} as const;
export type Edition = keyof typeof editions;
export const titles = Object.keys(editions) as Edition[];
type City = (typeof editions)[Edition]['city'];
type Dms = [number, number, number, number];
type Reading = { rise: string; sun: Dms; moon: Dms; overrides?: Partial<Record<Part, string>> };
type Day = {
  date: string;
  // The four limb names and endings repeat across cities with the exceptions below.
  endings: Record<Part, [string, string, boolean?]>;
  cities: Record<Exclude<City, 'Mainpuri'>, Reading>;
  mainpuriRise: string;
};

// Transcribed from the 24-hour Indian city view of Shri Suryasiddhantiya
// Sthaniya Panchanga. Mainpuri has only an independent solar reference.
export const samples: Day[] = [
  {
    date: '2026-07-15',
    endings: {
      Tithi: ['Shukla Pratipada', '13:33'],
      Nakshatra: ['Pushya', '00:38', true],
      Yoga: ['Harshana', '10:54'],
      Karana: ['Bava', '13:33'],
    },
    cities: {
      Kashi: { rise: '05:18', sun: [2, 27, 50, 34], moon: [3, 5, 18, 5] },
      'Jagannath Puri': {
        rise: '05:18',
        sun: [2, 27, 50, 33],
        moon: [3, 5, 17, 47],
        overrides: { Tithi: '13:34', Karana: '13:34' },
      },
      Patna: {
        rise: '05:09',
        sun: [2, 27, 50, 12],
        moon: [3, 5, 12, 39],
        overrides: { Tithi: '13:34', Karana: '13:34' },
      },
      Raipur: { rise: '05:32', sun: [2, 27, 51, 7], moon: [3, 5, 26, 12] },
      Prayagraj: { rise: '05:22', sun: [2, 27, 50, 44], moon: [3, 5, 20, 39] },
      Gaya: {
        rise: '05:11',
        sun: [2, 27, 50, 18],
        moon: [3, 5, 13, 56],
        overrides: { Tithi: '13:34', Karana: '13:34' },
      },
    },
    mainpuriRise: '05:28',
  },
  {
    date: '2026-08-10',
    endings: {
      Tithi: ['Krishna Dwadashi', '05:59'],
      Nakshatra: ['Ardra', '11:40'],
      Yoga: ['Vajra', '22:56'],
      Karana: ['Taitila', '05:59'],
    },
    cities: {
      Kashi: { rise: '05:30', sun: [3, 22, 35, 34], moon: [2, 16, 19, 34] },
      'Jagannath Puri': {
        rise: '05:27',
        sun: [3, 22, 35, 25],
        moon: [2, 16, 17, 29],
        overrides: { Yoga: '22:57' },
      },
      Patna: { rise: '05:21', sun: [3, 22, 35, 12], moon: [2, 16, 14, 10] },
      Raipur: { rise: '05:41', sun: [3, 22, 36, 1], moon: [2, 16, 26, 26] },
      Prayagraj: { rise: '05:34', sun: [3, 22, 35, 44], moon: [2, 16, 22, 12] },
      Gaya: { rise: '05:23', sun: [3, 22, 35, 16], moon: [2, 16, 15, 12] },
    },
    mainpuriRise: '05:42',
  },
  {
    date: '2026-12-25',
    endings: {
      Tithi: ['Krishna Dwitiya', '03:05', true],
      Nakshatra: ['Punarvasu', '02:45', true],
      Yoga: ['Brahma', '11:52'],
      Karana: ['Taitila', '16:15'],
    },
    cities: {
      Kashi: { rise: '06:46', sun: [8, 8, 39, 40], moon: [2, 21, 24, 23] },
      'Jagannath Puri': { rise: '06:23', sun: [8, 8, 38, 41], moon: [2, 21, 10, 35] },
      Patna: { rise: '06:38', sun: [8, 8, 39, 20], moon: [2, 21, 19, 37] },
      Raipur: { rise: '06:43', sun: [8, 8, 39, 32], moon: [2, 21, 22, 29] },
      Prayagraj: { rise: '06:51', sun: [8, 8, 39, 52], moon: [2, 21, 27, 18] },
      Gaya: { rise: '06:37', sun: [8, 8, 39, 16], moon: [2, 21, 18, 52] },
    },
    mainpuriRise: '07:00',
  },
];

export function cityChecks(city: City, sample: Day, method: MandaMethod, bija: Bija) {
  const { date } = sample;
  if (city === 'Mainpuri') {
    const at = printedInstant(date, sample.mainpuriRise);
    if (at === undefined) throw Error('Invalid Mainpuri sunrise');
    const calculated = events(at, { name: city, lat: 27.23, lon: 79.02, zone: 'Asia/Kolkata' }).Sunrise;
    return {
      kind: 'solar' as const,
      rise: sample.mainpuriRise,
      calculated,
      offset: calculated === undefined ? null : (calculated - at) / 60000,
      predictions: parts.map((key) => ({ key, ...traditionalEnd(at, key, method, bija) })),
    };
  }
  const row = sample.cities[city];
  const at = printedInstant(date, row.rise);
  if (at === undefined) throw Error('Invalid online sunrise');
  const endings = parts.map((key) => {
    const [expected, standard, nextDay] = sample.endings[key];
    const entry = printedEnding(date, row.rise, { clock: row.overrides?.[key] ?? standard, nextDay });
    if (!entry) throw Error('Invalid online ending');
    return compareEnding(entry, key, expected, method, bija);
  });
  const positions = [row.sun, row.moon].map((angle, i) => {
    const reference = printedLongitude(...angle);
    if (reference === undefined) throw Error('Invalid online position');
    return comparePosition(at, i, reference, method, bija);
  });
  return { kind: 'daily' as const, rise: row.rise, endings, positions };
}
