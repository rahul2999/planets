import { definitionByName } from '../../astrology/yogas/catalogue';
import type { Combination } from '../../astrology/analysis';
import { interpretations } from './interpretations';

const aliases: Record<string, string[]> = {
  'Gaja Kesari': ['Kesari', 'Gajakesari'],
  'Budha Aditya': ['Budhaditya'],
  'Chandra Mangala': ['Chandra Mangal'],
  'Neecha Bhanga': ['Neech Bhanga', 'Nicha Bhanga'],
  'Kalpadruma · Parijata': ['Kalpa Vriksha', 'Parijatha'],
  Ubhayachari: ['Ubhayachara', 'Ubhayacari'],
  Veshi: ['Vesi'],
  Voshi: ['Vasi', 'Vashi', 'Vosi'],
  Durudhara: ['Durudhura', 'Durdhara'],
  Amala: ['Amalakirti'],
  Shasha: ['Sasa', 'Shasa'],
  Virinchi: ['Vairinchi', 'Vairinci'],
  Srikantha: ['Shrikantha'],
  Srinatha: ['Shrinatha'],
  Sushubha: ['Susubha'],
  Vasumati: ['Vasumat'],
  Veena: ['Vallaki', 'Vina'],
  Dama: ['Damini'],
  Shula: ['Sula', 'Shoola'],
  Pasha: ['Pasa'],
  Shakata: ['Sakata'],
  'Akhanda Samrajya': ['Akhand Samrajya'],
  Lakshmi: ['Laxmi'],
  'Shubha Kartari': ['Subha Kartari'],
  'Papa Kartari': ['Paap Kartari'],
  Manglik: ['Kuja Dosha', 'Mangal Dosha'],
  'Kala Sarpa': ['Kaal Sarp'],
};
const references: Record<string, string> = {
  'Gaja Kesari': 'Phaladipika 6.14 · Kesari condition',
  Amala: 'Brihat Parashara Hora Shastra 36 · Amala',
  Adhi: 'Phaladipika 6.42 · Moon reference',
  Sunapha: 'Brihat Parashara Hora Shastra 37',
  Anapha: 'Brihat Parashara Hora Shastra 37',
  Ubhayachari: 'Brihat Parashara Hora Shastra 38',
  Parivartana: 'Phaladipika 6.32–34',
  Saraswati: 'Phaladipika 6.26 · own or exaltation version',
  'Neecha Bhanga': 'Phaladipika 7.26–30 · angular rulers',
};
export const referenceFor = (name: string) => definitionByName.get(name)?.source ?? references[name];
export function normalizeSearch(input: string) {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}
export function matchesQuery([name, , rule]: Combination, query: string) {
  if (!query) return true;
  const { benefit, challenge } = interpretations[name];
  const names = [name, ...(aliases[name] ?? aliases[name.split(' · ')[0]] ?? [])];
  return (
    names.some((n) => normalizeSearch(n + ' Yoga').includes(query)) ||
    [rule, benefit, challenge, referenceFor(name) ?? ''].some((text) => normalizeSearch(text).includes(query))
  );
}
