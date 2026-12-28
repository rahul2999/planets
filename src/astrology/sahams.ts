import { signOf } from './analysis';
import { lords, norm, planets, type Sky } from './sky';
import { solarClock } from './strength';

type Point = { name: string; angle: number };
export function lot(a: number, b: number, c: number) {
  const correction = norm(c - b) > norm(a - b) ? 30 : 0;
  return { angle: norm(a - b + c + correction), correction };
}
export function fortune(s: Sky, daylight: boolean) {
  const [sun, moon] = s.longitudes;
  const [a, b] = daylight ? [moon, sun] : [sun, moon];
  const punya = lot(a, b, s.asc);
  return { fortuna: norm(a - b + s.asc), punya: punya.angle, correction: punya.correction };
}
export function sahams(s: Sky, daylight = solarClock(s)?.daylight) {
  if (daylight === undefined) return [];
  const bodies = s.longitudes.map((angle, i) => ({ name: planets[i], angle }));
  const [sun, moon, mars, mercury, jupiter, venus, saturn] = bodies;
  const house = (n: number) => ({ name: n === 1 ? 'Lagna' : 'H' + n, angle: norm(s.asc + 30 * (n - 1)) });
  const lord = (p: Point) => bodies[lords[signOf(p.angle)]];
  const asc = house(1),
    ruler = lord(asc),
    light = daylight ? sun : moon;
  const rows: (Point & { formula: string; correction: number; daylight: boolean })[] = [];
  function add(name: string, first: Point, second: Point, c = asc, fixed = false) {
    const [a, b] = daylight || fixed ? [first, second] : [second, first];
    const row = {
      name,
      formula: a.name + ' − ' + b.name + ' + ' + c.name,
      daylight: !!daylight,
      ...lot(a.angle, b.angle, c.angle),
    };
    rows.push(row);
    return row;
  }
  const punya = add('Punya', moon, sun);
  add('Vidya', sun, moon);
  add('Yasas', jupiter, punya);
  add('Mitra', jupiter, punya, venus);
  add('Mahatmya', punya, mars);
  add('Asha', saturn, mars);
  add('Samartha', ruler === mars ? jupiter : mars, ruler);
  add('Bhratri', jupiter, saturn, asc, true);
  add('Gaurava', jupiter, moon, sun);
  add('Pitri', saturn, sun);
  add('Rajya', saturn, sun);
  add('Matri', moon, venus);
  add('Putra', jupiter, moon);
  add('Jeeva', saturn, jupiter);
  add('Karma', mars, mercury);
  add('Roga', asc, moon);
  add('Kali', jupiter, mars);
  const sastra = add('Sastra', jupiter, saturn, mercury);
  add('Bandhu', mercury, moon);
  add('Mrityu', house(8), moon, asc, true);
  add('Paradesa', house(9), lord(house(9)), asc, true);
  add('Artha', house(2), lord(house(2)), asc, true);
  add('Paradara', venus, sun);
  add('Vanik', moon, mercury);
  add('Karyasiddhi', saturn, light, lord(light), true);
  add('Vivaha', venus, saturn);
  add('Santapa', saturn, moon, house(6));
  add('Sraddha', venus, mars);
  add('Preeti', sastra, punya);
  add('Jadya', mars, saturn, mercury);
  add('Vyapara', mars, saturn, asc, true);
  add('Satru', mars, saturn);
  add('Jalapatana', { name: '15° Cancer', angle: 105 }, saturn);
  add('Bandhana', punya, saturn);
  add('Apamrityu', house(8), mars);
  add('Labha', house(11), lord(house(11)), asc, true);
  return rows;
}
