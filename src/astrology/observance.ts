import { SearchMoonPhase } from 'astronomy-engine';
import { day, luminaries, mansion, norm, type Settings } from './sky';
import { limbs, nextChange, type Window } from './calendar';
import { signs } from './chart';
import { localDate, type Place } from '../locations/places';
import { resolveWall } from '../locations/time';

const samvatsara =
  'Prabhava Vibhava Shukla Pramoduta Prajotpatti Angirasa Shrimukha Bhava Yuva Dhata Ishvara Bahudhanya Pramathi Vikrama Vrisha Chitrabhanu Svabhanu Tarana Parthiva Vyaya Sarvajit Sarvadhari Virodhi Vikriti Khara Nandana Vijaya Jaya Manmatha Durmukha Hevilambi Vilambi Vikari Sharvari Plava Shubhakrit Shobhakrit Krodhi Vishvavasu Parabhava Plavanga Kilaka Saumya Sadharana Virodhikrit Paridhavi Pramadi Ananda Rakshasa Nala Pingala Kalayukti Siddharthi Raudra Durmati Dundubhi Rudhirodgari Raktakshi Krodhana Akshaya'.split(
    ' ',
  );
const amrit = [
  42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54,
];
const varjyam = [
  50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14, 56, 24, 20, 10, 10, 18, 16, 24, 30,
];
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
function midnight(wall: number, zone: string) {
  for (const t of ['00:00', '01:00', '02:00']) {
    const instant = resolveWall(iso(wall), t, zone)[0];
    if (instant !== undefined) return instant;
  }
}
function newYear(y: number, settings: Settings) {
  // First conjunction with the sidereal Sun in Pisces, including Adhika Chaitra.
  let cursor = Date.UTC(y - 1, 10, 1);
  for (let n = 0; n < 10; n++) {
    const next = SearchMoonPhase(0, new Date(cursor), 32);
    if (!next) break;
    const ms = +next.date;
    if (luminaries(ms, settings)[0] >= 330) return ms;
    cursor = ms + day;
  }
}
export function observance(at: number, site: Place, settings: Settings, hours: Window[]) {
  const [sun, moon] = luminaries(at, settings),
    sign = Math.floor(sun / 30);
  const wall = localDate(new Date(at), site.zone);
  const weekday = new Date(wall).getUTCDay();
  const y = new Date(wall).getUTCFullYear();
  const start = midnight(wall, site.zone),
    end = midnight(wall + day, site.zone) ?? midnight(wall + 2 * day, site.zone);
  const yearStart = newYear(y, settings);
  const year = yearStart === undefined ? null : y - Number(at < yearStart);
  const phase = norm(moon - sun);
  const facts = {
    Paksha: phase < 180 ? 'Shukla' : 'Krishna',
    Phase: [
      'New Moon',
      'Waxing crescent',
      'First quarter',
      'Waxing gibbous',
      'Full Moon',
      'Waning gibbous',
      'Last quarter',
      'Waning crescent',
    ][Math.floor(norm(phase + 22.5) / 45)],
    'Solar month': signs[sign],
    Ritu: ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira'][Math.floor(sign / 2)],
    Ayana: sign >= 9 || sign < 3 ? 'Uttarayana' : 'Dakshinayana',
    Samvatsara: year === null ? 'Unavailable' : samvatsara[(((year - 1987) % 60) + 60) % 60],
    'Shaka / Vikrama': year === null ? 'Unavailable' : year - 78 + ' / ' + (year + 57),
  };
  const windows: Window[] = [];
  const marks: string[] = [];
  if (hours.length >= 12) {
    const rise = hours[0][1],
      set = hours[11][2],
      next = hours[23]?.[2];
    const part = (set - rise) / 15;
    for (const n of [[14], [9, 12], [4], [8], [6, 12], [4, 9], [1, 2]][weekday])
      windows.push(['Dur Muhurta', rise + (n - 1) * part, rise + n * part]);
    if (next) {
      const night = (next - set) / 15;
      if (weekday === 2) windows.push(['Dur Muhurta', set + 6 * night, set + 7 * night]);
      windows.push(['Pradosh', set, set + 3 * night], ['Nishita', set + 7 * night, set + 8 * night]);
    }
    windows.push(['Brahma Muhurta', rise - 96 * 60000, rise - 48 * 60000]);
  }
  if (start !== undefined && end !== undefined) {
    const signAt = (ms: number) => Math.floor(luminaries(ms, settings)[0] / 30);
    if (signAt(start - 1) !== signAt(end - 1)) marks.push(signs[signAt(end - 1)] + ' Sankranti');
    for (let i = 0, ms = start; i < 3 && ms < end; i++) {
      const t = limbs(...(luminaries(ms, settings) as [number, number])).Tithi;
      if (/Ekadashi|Purnima|Amavasya/.test(t)) marks.push(t);
      ms = nextChange(ms, 'Tithi', settings) + 1000;
    }
    // Begin far enough before midnight to capture the full first star.
    let from = nextChange(start - 2 * day, 'Nakshatra', settings);
    for (let n = 0; n < 6 && from < end; n++) {
      const to = nextChange(from + 1000, 'Nakshatra', settings);
      const i = mansion(luminaries((from + to) / 2, settings)[1]).index;
      const size = (to - from) / 60;
      for (const g of [amrit[i], varjyam[i], ...(i === 18 ? [20] : [])]) {
        const a = from + g * size;
        if (a >= start && a < end)
          windows.push([g === amrit[i] ? 'Amrit Kalam' : 'Varjyam', a, a + 4 * size]);
      }
      from = to;
    }
  }
  return { facts, marks, windows: windows.sort((a, b) => a[1] - b[1]) };
}
