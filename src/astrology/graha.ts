import { karakas, projection } from './indicators';
import { signOf, dignity } from './analysis';
import { wrap, strengths } from './rasiStrength';
import { type Sky, lords } from './sky';

// Project from the planet through each of its signs. The two nodes have one sign each.
export function grahaArudhas(data: Sky) {
  const { p, stronger } = strengths(data);
  return p.map((source, i) => {
    const owned = i === 7 ? [10] : i === 8 ? [7] : lords.flatMap((owner, k) => (owner === i ? [k] : []));
    if (owned.length === 2 && stronger(owned[0], owned[1]) === owned[1]) owned.reverse();
    return owned.map((via) => ({ via, ...projection(source, via) }));
  });
}

// Use the same ruler and sign judgements as the sign periods. For two
// candidates in one sign, compare their progress in that sign.
export function jaimini(s: Sky, eight = false, power = strengths(s)) {
  const { p, rulers, axis, stronger } = power;
  const lagna = signOf(s.asc);
  const ak = karakas(s, eight)[0].i;
  const arc = (i: number) => (i >= 7 ? 30 - (s.longitudes[i] % 30) : s.longitudes[i] % 30);
  const best = (a: number, b: number) =>
    power.preferPlanet(a, b) ??
    (p[a] === p[b] ? (arc(a) >= arc(b) ? a : b) : stronger(p[a], p[b]) === p[a] ? a : b);
  const base = axis(lagna);
  const eligible = [5, 7, 11]
    .map((n) => rulers[wrap(base + n)])
    .filter((i) => p[i] % 2 === 0 && wrap(p[i] - base) >= 6);
  const eighth = wrap(p[ak] + 7),
    lord = rulers[eighth];
  const fallback = [lord, ...p.flatMap((x, i) => (x === eighth ? [i] : []))];
  const candidate = (eligible.length ? eligible : fallback).reduce(best);
  const brahma = candidate >= 6 ? (candidate + 5) % 9 : candidate;
  const pair = [rulers[wrap(lagna + 1)], rulers[wrap(lagna + 7)]];
  const rudra = pair.reduce(best);
  const node = p.slice(7).some((x) => x === p[ak] || x === eighth);
  const promoted = ['Exalted', 'Own sign'].includes(dignity(lord, p[lord]));
  const maheswara = node ? 5 : promoted ? best(lord, rulers[wrap(p[ak] + 11)]) : lord;
  return {
    ak,
    base,
    brahma,
    candidate,
    alternate: eligible.length === 0,
    rudra,
    pair,
    maheswara,
    node,
    promoted,
  };
}
