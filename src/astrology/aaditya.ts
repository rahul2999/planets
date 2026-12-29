import type { Bija, MandaMethod } from './makaranda';
import { compareEnding, printedEnding } from './printedEntry';

// Shri Aditya Panchangam 2083, front cover, right-hand Guru and Shukra notices.
// These are day labels. The clocks beside them belong to planetary events.
// Sunrise and Tithi end are separate observations from the Kashi daily table.
export const aadityaDates = [
  {
    date: '2026-07-15',
    notice: 'Jupiter · setting',
    label: 'Shukla Pratipada',
    rise: '05:18',
    clock: '13:33',
  },
  {
    date: '2026-08-10',
    notice: 'Jupiter · rising',
    label: 'Krishna Dwadashi',
    rise: '05:30',
    clock: '05:59',
  },
  { date: '2026-10-13', notice: 'Venus · setting', label: 'Shukla Tritiya', rise: '05:56', clock: '21:49' },
  {
    date: '2026-10-28',
    notice: 'Venus · rising',
    label: 'Krishna Tritiya',
    rise: '06:05',
    clock: '03:57',
    nextDay: true,
  },
];

export function aadityaChecks(method: MandaMethod, bija: Bija) {
  return aadityaDates.map(({ date, notice, label, rise, clock, nextDay }) => {
    const entry = printedEnding(date, rise, { clock, nextDay });
    if (!entry) throw Error('Invalid Kashi time');
    return { date, notice, rise, ...compareEnding(entry, 'Tithi', label, method, bija) };
  });
}
