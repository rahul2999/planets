import { projection } from './indicators';
import { strengths } from './rasiStrength';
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
