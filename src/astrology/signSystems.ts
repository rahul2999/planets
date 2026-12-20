export const systems = [
  'Narayana',
  'Lagnaamsaka',
  'Padanaathaamsa',
  'Chara · Parasara',
  'Chara · K.N. Rao',
  'Lagna Kendradi',
  'Atmakaraka Kendradi',
  'Sudasa',
  'Drig',
  'Trikona',
  'Yogardha',
  'Shoola',
  'Niryaana Shoola',
  'Brahma',
  'Sthira',
  'Rudramsa Mandooka',
  'Navamsa',
  'Varnada',
  'Sudarsana Chakra',
] as const;
export type SignSystem = (typeof systems)[number];
export const signChoices = ['Kalachakra', ...systems] as const;
export type SignChoice = (typeof signChoices)[number];
export function defaultDivision(system: SignChoice) {
  if (system === 'Lagnaamsaka' || system === 'Padanaathaamsa') return 'D9';
  if (system === 'Rudramsa Mandooka') return 'D11';
  return 'D1';
}
