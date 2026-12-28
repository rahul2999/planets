import { AstroTime, Vector, Ecliptic } from 'astronomy-engine';
import { day, longitudeAt, norm, planets, rad, stars, zodiacOffset, type Settings } from './sky';
import { sweep, type Crossing, type CrossingQuery } from './crossings';

// In Nakshatra order. ESA Hipparcos I/239, epoch J1991.25.
// Designation, HIP, ICRS RA and Dec (degrees), μα cos δ and μδ (mas/year).
export const markers: [string, number, number, number, number, number][] = [
  ['Beta Ari', 8903, 28.65978771, 20.80829949, 96.32, -108.8],
  ['41 Ari', 13209, 42.49578911, 27.26079044, 65.47, -116.59],
  ['Eta Tau', 17702, 56.87110065, 24.10524193, 19.35, -43.11],
  ['Alpha Tau', 21421, 68.98000195, 16.50976164, 62.78, -189.36],
  ['Lambda Ori', 26207, 83.78449043, 9.93416294, -1.03, -1.86],
  ['Alpha Ori', 27989, 88.79287161, 7.40703634, 27.33, 10.86],
  ['Beta Gem', 37826, 116.33068263, 28.02631031, -625.69, -45.95],
  ['Delta Cnc', 42911, 131.17129209, 18.15486399, -17.1, -228.46],
  ['Zeta Hya', 43813, 133.84868687, 5.9455277, -99.76, 14.65],
  ['Alpha Leo', 49669, 152.09358075, 11.96719513, -249.4, 4.91],
  ['Delta Leo', 54872, 168.52671705, 20.52403384, 143.31, -130.43],
  ['Beta Leo', 57632, 177.26615977, 14.57233687, -499.02, -113.78],
  ['Delta Crv', 60965, 187.4665965, -16.51509397, -209.97, -139.3],
  ['Alpha Vir', 65474, 201.2983523, -11.16124491, -42.5, -31.73],
  ['Alpha Boo', 69673, 213.91811403, 19.18726997, -1093.45, -1999.4],
  ['Alpha² Lib', 72622, 222.71990536, -16.04161047, -105.69, -69.0],
  ['Delta Sco', 78401, 240.08338225, -22.62162024, -8.67, -36.9],
  ['Alpha Sco', 80763, 247.35194804, -26.43194608, -10.16, -23.21],
  ['Lambda Sco', 85927, 263.40219373, -37.10374835, -8.9, -29.95],
  ['Delta Sgr', 89931, 275.24842337, -29.82803914, 29.96, -26.38],
  ['Sigma Sgr', 92855, 283.81631956, -26.29659428, 13.87, -52.65],
  ['Alpha Aql', 97649, 297.6945086, 8.86738491, 536.82, 385.54],
  ['Beta Del', 101769, 309.38695734, 14.59520289, 118.28, -47.65],
  ['Lambda Aqr', 112961, 343.15360192, -7.57967878, 19.51, 32.71],
  ['Alpha Peg', 113963, 346.1900702, 15.20536786, 61.1, -42.56],
  ['Gamma Peg', 1067, 3.30895828, 15.18361593, 4.7, -8.24],
  ['Zeta Psc', 5737, 18.43250986, 7.57548895, 141.66, -55.62],
];

export function referenceLongitude(ms: number, index: number, settings: Settings) {
  const [, , ra, dec, pmRA, pmDec] = markers[index];
  const time = new AstroTime(new Date(ms));
  const years = time.tt / 365.25 + 8.75;
  const d = (dec + (pmDec * years) / 3600000) * rad;
  const a = (ra + (pmRA * years) / (3600000 * Math.cos(dec * rad))) * rad;
  const v = new Vector(Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d), time);
  return norm(Ecliptic(v).elon - zodiacOffset(ms, settings));
}

export function starContacts({ start, days, settings, planet }: CrossingQuery, index: number) {
  const rows: Crossing[] = [];
  const [name, hip] = markers[index];
  const cache = new Map<number, number>();
  function star(t: number) {
    const hit = cache.get(t);
    if (hit !== undefined) return hit;
    const value = referenceLongitude(t, index, settings);
    cache.set(t, value);
    return value;
  }
  planets.forEach((body, i) => {
    if (planet && planet !== body) return;
    sweep(
      start,
      start + days * day,
      (t) => norm(longitudeAt(t, i, settings) - star(t)),
      [0],
      (at, _, direct) => {
        rows.push({
          at,
          body,
          label: stars[index] + ' · ' + name + ' (HIP ' + hip + ') · ' + (direct ? 'Direct' : 'Retrograde'),
        });
      },
    );
  });
  return rows.sort((a, b) => a.at - b.at);
}
