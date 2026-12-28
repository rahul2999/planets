import { intervals } from './dayPlan';
import type { Window } from './calendar';
import { luminaries, norm, mansion, planets, type Settings } from './sky';
export const birds = ['Vulture', 'Owl', 'Crow', 'Cock', 'Peacock'];
export function birthBird(sun: number, moon: number) {
  const star = mansion(moon),
    waxing = norm(moon - sun) < 180;
  const group = [5, 11, 16, 21, 27].findIndex((limit) => star.index < limit);
  return { star, waxing, bird: birds[waxing ? group : 4 - group], group };
}
const actions: Record<string, string> = { E: 'Eating', W: 'Walking', R: 'Ruling', S: 'Sleeping', D: 'Death' };
// The four rotations correspond to waxing day/night, then waning day/night.
const sequences = ['EWRSD', 'DWSER', 'WEDSR', 'ESWDR'];
const opening = ['EDEDSRW', 'DWDWSER', 'WSWDRES', 'EDESWRD'];
export function activity(bird: string, weekday: number, waxing: boolean, i: number) {
  const row = (waxing ? 0 : 2) + (i < 5 ? 0 : 1);
  const cycle = sequences[row],
    first = cycle.indexOf(opening[row][weekday]);
  const offset = [1, -1, 2, -1][row] * birds.indexOf(bird);
  return actions[cycle[(first + offset + 5 + i) % 5]];
}
export function pakshi(hours: Window[], bird: string, settings: Settings) {
  if (hours.length !== 24 || !birds.includes(bird)) return [];
  const weekday = planets.indexOf(hours[0][0]);
  const [sun, moon] = luminaries(hours[0][1], settings);
  return intervals(hours, 5, (i) => bird + ' · ' + activity(bird, weekday, norm(moon - sun) < 180, i));
}
