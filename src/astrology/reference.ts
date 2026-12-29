import { amsa } from './amsa';
import { karakas } from './indicators';
import { weights } from './measures';
import { mansion, planets, stars, type Sky } from './sky';

// Fixed Krittika-first Nara Chakra, independent of the birth star.
const regions = [
  ['Head', 'Crown', 'Forehead', 'Brows', 'Eyes', 'Nose', 'Face', 'Ears', 'Chin and lips'],
  ['Hands', 'Right hand', 'Left hand', 'Fingers'],
  ['Torso', 'Neck', 'Chest', 'Breast', 'Abdomen', 'Right flank', 'Left flank', 'Back', 'Waist'],
  ['Pelvis', 'Genitals', 'Anus'],
  ['Legs', 'Right thigh', 'Left thigh', 'Shins', 'Ankles', 'Tops of feet', 'Soles'],
];
export const zones = regions.map(([name]) => name);
export const fingers = ['Jupiter', 'Saturn', 'Sun', 'Mercury'];
export const categories = ['All', 'Karakas', 'Nara Chakra', 'Fingers', 'Deities', 'Rulers'] as const;
export function references(s: Sky, eight: boolean) {
  const entries: {
    category: (typeof categories)[number];
    name: string;
    description: string;
    zone?: string;
  }[] = [];
  for (const r of karakas(s, eight))
    entries.push({
      category: 'Karakas',
      name: r.name + 'karaka · ' + r.code,
      description: r.planet + ' · ' + r.meaning + (r.tied ? ' · Tied' : ''),
    });
  const positions = [...s.longitudes, s.asc].map((v) => mansion(v).index);
  regions
    .flatMap(([zone, ...parts]) => parts.map((part) => ({ zone, part })))
    .forEach(({ zone, part }, n) => {
      const index = (n + 2) % 27;
      const bodies = positions.flatMap((v, i) => (v === index ? [planets[i] ?? 'Lagna'] : []));
      entries.push({
        category: 'Nara Chakra',
        zone,
        name: stars[index],
        description: [part, ...bodies].join(' · '),
      });
    });
  fingers.forEach((name, i) => {
    entries.push({
      category: 'Fingers',
      name,
      description: ['Index', 'Middle', 'Ring', 'Little'][i] + ' finger',
    });
  });
  ['Agni', 'Varuna', 'Skanda', 'Vishnu', 'Indra', 'Shachi', 'Brahma'].forEach((description, i) => {
    entries.push({ category: 'Deities', name: planets[i], description });
  });
  for (const id of Object.keys(weights) as (keyof typeof weights)[]) {
    const groups = new Map<string, string[]>();
    [...s.longitudes, s.asc].forEach((v, i) => {
      const ruler = amsa(v, id);
      const bodies = groups.get(ruler) ?? [];
      bodies.push(planets[i] ?? 'Lagna');
      groups.set(ruler, bodies);
    });
    for (const [ruler, bodies] of groups)
      entries.push({ category: 'Rulers', name: id + ' · ' + ruler, description: bodies.join(', ') });
  }
  return entries;
}
