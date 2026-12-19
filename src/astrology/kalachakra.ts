import { mansion } from './sky';
import type { Segment } from './dashas';
const years = [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10];
const savya = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 7, 6, 5, 3, 4, 2, 1, 0, 11, 10, 9, 8];
const apasavya = savya.slice().reverse();
export function kalachakra(angle: number) {
  const star = mansion(angle);
  const reverse = star.index % 6 >= 3;
  const second = reverse ? star.index % 6 !== 3 : star.index % 6 === 1;
  const wheel = reverse ? apasavya : savya;
  const start = (second ? 12 : 0) + (star.pada - 1) * 9;
  const nine = (index: number) => Array.from({ length: 9 }, (_, i) => wheel[(index + i) % 24]);
  const total = (index: number) => nine(index).reduce((sum, i) => sum + years[i], 0);
  const group = nine(start);
  const span = total(start);
  const used = span * (((angle * 108) / 360) % 1);
  let first = -used,
    index = start;
  while (first + years[wheel[index % 24]] <= 1e-10) {
    first += years[wheel[index % 24]];
    index++;
  }
  function series(offset: number, begin: number, scale: number) {
    let cursor = begin;
    return nine(offset).map((lord, k) => {
      const first = cursor;
      cursor += years[lord] * scale;
      return { first, last: cursor, lord, index: (offset + k) % 24 };
    });
  }
  const rows = series(index, first, 1);
  function children(parent: Segment) {
    const sub = series(parent.index, parent.first, (parent.last - parent.first) / total(parent.index));
    sub[sub.length - 1].last = parent.last;
    return sub;
  }
  return {
    rows,
    children,
    reverse,
    second,
    star,
    span,
    deha: group[reverse ? 8 : 0],
    jeeva: group[reverse ? 0 : 8],
  };
}
