import { intervals } from './dayPlan';
import type { Window } from './calendar';
import { planets, norm } from './sky';
const elements = ['Earth', 'Water', 'Fire', 'Air', 'Ether'];
export function bhuta(hours: Window[]) {
  const result: Window[] = [];
  if (hours.length !== 24) return result;
  const first = [2, 1, 2, 0, 4, 1, 3][planets.indexOf(hours[0][0])];
  const end = hours[23][2];
  for (let t = hours[0][1], i = 0; t < end; i++) {
    const j = i % 10;
    const k = (first + (j < 5 ? j : 9 - j)) % 5;
    const next = Math.min(t + (k + 1) * 360000, end);
    result.push([elements[k] + (j < 5 ? ' · Aroha' : ' · Avaroha'), t, next]);
    t = next;
  }
  return result;
}
export function dinaVela(hours: Window[]) {
  if (hours.length !== 24) return [];
  const weekday = planets.indexOf(hours[0][0]);
  return intervals(hours, 8, (i) => 'Dina Vela · ' + ['Tamas', 'Sattva', 'Rajas'][(weekday + i) % 3]);
}
export function lunarVela(moon: number) {
  return (Math.floor((((norm(moon) * 27) / 360) % 1) * 36 + 1e-10) % 36) + 1;
}
