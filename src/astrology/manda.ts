import { norm } from './sky';

// Makarandasārini, 1923, folios 15–19. Manda in arcminutes, every 10°
// from 0 through 180. See docs/models.md for readings and interpolation.
const samples = [
  [0, 111, 219, 320, 414, 498, 570, 627, 667, 689, 691, 670, 629, 566, 482, 381, 265, 136, 0],
  [0, 47, 92, 134, 171, 203, 230, 250, 262, 267, 265, 255, 238, 212, 182, 143, 99, 51, 0],
  [0, 52, 102, 149, 192, 229, 260, 283, 299, 305, 303, 292, 271, 243, 205, 161, 111, 57, 0],
  [0, 19, 38, 54, 69, 81, 92, 99, 103, 105, 104, 100, 93, 83, 70, 55, 38, 20, 0],
  [0, 76, 150, 219, 282, 338, 385, 422, 447, 459, 457, 441, 411, 369, 312, 245, 169, 87, 0],
];

// Reconstruct one-degree entries using a cubic through four surrounding
// samples. Extend by odd reflection at the two zeros. Round once per entry.
function expand(values: number[]) {
  const v = [-values[1], ...values, -values[17]];
  const entries = Array.from({ length: 180 }, (_, degree) => {
    const i = Math.floor(degree / 10),
      t = (degree % 10) / 10;
    const [a, b, c, d] = v.slice(i, i + 4);
    return Math.round(
      (-a * t * (t - 1) * (t - 2) +
        3 * b * (t + 1) * (t - 1) * (t - 2) -
        3 * c * (t + 1) * t * (t - 2) +
        d * (t + 1) * t * (t - 1)) /
        6,
    );
  });
  entries.push(0);
  return entries;
}

const tables = samples.map(expand);
export function tabularManda(planet: number, angle: number) {
  const values = tables[planet - 2];
  const x = norm(angle),
    reduced = Math.min(x, 360 - x);
  const a = Math.min(179, Math.floor(reduced));
  const minutes = values[a] + (values[a + 1] - values[a]) * (reduced - a);
  return (x > 180 ? -minutes : minutes) / 60;
}
