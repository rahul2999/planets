import { expect, test } from 'vitest';
import { findTools } from '../../../src/features/reading/toolSearch';

test.each([
  ['Ṣaḍbala', 'Shadbala'],
  ['daśā', 'Dashas'],
  ['Gocara गोचर', 'Gochar'],
  ['महादशा', 'Dashas'],
  ['strong unknown term', undefined],
  ['नक्षत्र', 'Nakshatras'],
  ['आरूढ़', 'Arudha Padas'],
  ['kala chakra', 'Panchang'],
  ['Kalachakra', 'Kalachakra'],
  ['Ubhaya Paryaya', 'Ubhaya Paryaaya'],
  ['कुंडली', 'Charts'],
  ['ग्रह', 'Planetary positions'],
  ['Brahma', 'Brahma'],
])('search for %s', (text, expected) => {
  expect(findTools(text as string)[0]?.items[0].name).toBe(expected);
});
