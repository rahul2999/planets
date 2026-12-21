import { named } from './named';
import { studyRules } from './study';
import { phala } from './phaladipika';
import { nabhasa } from './nabhasa';
import { houseYogas } from './families';
import { resources } from './resources';

// Stable Planets numbers. Alternate readings remain available in All groups.
// The corresponding table in docs/yoga-index.md is checked against this order.
const basic = [
  'Gaja Kesari',
  'Budha Aditya',
  'Chandra Mangala',
  'Dharma Karmadhipati',
  'Ruchaka',
  'Bhadra',
  'Hamsa',
  'Malavya',
  'Shasha',
  'Parivartana',
  'Neecha Bhanga',
  'Viparita Raja',
  'Adhi',
  'Amala',
  'Saraswati',
  'Lakshmi',
  'Raja · angular and trinal lords',
  'Dhana',
  'Sunapha',
  'Anapha',
  'Ubhayachari',
];
const alternatives = new Set([
  'Adhi · Lagna',
  'Vasumati · Lagna',
  'Lakshmi · Phaladipika',
  'Parvata · Phaladipika',
  'Kahala · Phaladipika',
  'Srinatha · Phaladipika',
  'Chamara · H1',
  'Chatra · H5',
  'Parijata · H11',
  'Musala · H12',
  'Brahma · angular rulers',
  'Chapa · angular exchange',
  'Raja Sambandha · Public exchange',
]);
const indexed = [
  ...basic,
  ...[...named, ...nabhasa, ...houseYogas, ...phala, ...studyRules, ...resources]
    .filter((r) => !alternatives.has(r.name))
    .map((r) => r.name),
];
export const yogaNumber = new Map(indexed.map((name, i) => [name, 'Y' + (i + 1)]));
