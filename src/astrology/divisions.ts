import { rising, sample } from './chart';

// Separate fictional layouts for interface testing. These are not calculated Vargas.
// Each entry gives the label, rising sign and nine zero-based sign indices.
export const divisions = {
  D1: ['Rashi', rising, sample.map((body) => body.index)],
  D9: ['Navamsha', 5, [3, 8, 8, 9, 6, 5, 10, 1, 7]],
  D10: ['Dashamsha', 3, [6, 0, 2, 9, 4, 7, 1, 5, 11]],
  D2: ['Hora', 4, [4, 3, 4, 3, 4, 3, 3, 4, 3]],
  D3: ['Drekkana', 5, [8, 3, 2, 5, 4, 3, 10, 5, 11]],
  D4: ['Chaturthamsha', 7, [7, 5, 5, 8, 2, 6, 10, 7, 1]],
  D5: ['Panchamsha', 0, [0, 1, 2, 5, 8, 9, 10, 11, 7]],
  D6: ['Shashthamsha', 7, [0, 4, 3, 7, 11, 9, 10, 2, 8]],
  D8: ['Ashtamsha', 2, [11, 3, 5, 4, 2, 6, 10, 0, 7]],
  D11: ['Rudramsha', 8, [0, 8, 3, 6, 10, 2, 11, 1, 7]],
  D7: ['Saptamsha', 10, [6, 9, 4, 11, 1, 0, 8, 10, 4]],
  D12: ['Dwadashamsha', 2, [8, 6, 5, 5, 4, 6, 0, 7, 1]],
  D16: ['Shodashamsha', 6, [10, 2, 0, 4, 3, 6, 9, 1, 7]],
  D20: ['Vimshamsha', 9, [3, 0, 10, 6, 2, 4, 9, 11, 5]],
  D24: ['Chaturvimshamsha', 7, [1, 5, 10, 6, 4, 9, 7, 8, 2]],
  D27: ['Saptavimshamsha', 0, [11, 0, 8, 3, 7, 4, 6, 5, 11]],
  D30: ['Trimshamsha', 9, [6, 2, 11, 1, 3, 8, 10, 9, 3]],
  D40: ['Khavedamsha', 8, [8, 3, 5, 0, 6, 1, 10, 2, 8]],
  D45: ['Akshavedamsha', 11, [11, 0, 3, 7, 2, 9, 4, 5, 11]],
  D60: ['Shashtiamsha', 4, [2, 4, 3, 8, 9, 10, 6, 7, 1]],
  D81: ['Nava Navamsha', 6, [11, 8, 7, 6, 5, 4, 10, 1, 7]],
  D108: ['Ashtottaramsha', 3, [1, 8, 7, 6, 5, 4, 3, 10, 2]],
  D144: ['Dwadasha Dwadashamsha', 5, [11, 0, 6, 3, 7, 2, 9, 4, 10]],
  Sun: ['Surya', sample[0].index, sample.map((body) => body.index)],
  Moon: ['Chandra', sample[1].index, sample.map((body) => body.index)],
} as const;

export type Division = keyof typeof divisions;
export const options = Object.keys(divisions) as Division[];

export const vargas = options
  .filter((id) => id.startsWith('D'))
  .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
