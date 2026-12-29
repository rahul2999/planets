import { directory } from './destinations';

const keywords: Record<string, string> = {
  Charts: 'kundli kundali कुंडली कुण्डली',
  Panchang: 'panchanga kala chakra daily timeline पंचांग तिथि होरा',
  'Yogas and Doshas': 'योग दोष',
  'Arudha Padas': 'arudha pada alternate rulers आरूढ आरूढ़',
  Shadbala: 'shad bala planetary strength षड्बल',
  'Planetary positions': 'ग्रह ग्रहों की स्थिति',
  Gochar: 'gochara gocara गोचर',
  Nakshatras: 'nakshatra नक्षत्र',
  Returns: 'शनि गुरु राहु केतु',
  Dashas: 'dasha mahadasha दशा महादशा',
  'Rasi Dashas': 'rashi राशि दशा',
  Vimshottari: 'विंशोत्तरी',
  Ashtakavarga: 'ashtaka varga अष्टकवर्ग',
};

function normalize(value: string) {
  // Strip Latin accents only. Vowel signs in Devanagari carry meaning.
  return value
    .trim()
    .toLowerCase()
    .normalize('NFC')
    .replace(/[śṣ]/g, 'sh')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replaceAll('aa', 'a')
    .replaceAll('dasa', 'dasha');
}

export function findTools(query: string) {
  const term = normalize(query);
  const words = term.split(/\s+/);
  const exact = (name: string) => Number(normalize(name) === term);
  return directory
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => {
          if ((item.sign || item.planetary) && term.length < 2) return false;
          const text = normalize([item.name, item.description, keywords[item.name]].join(' '));
          return words.every((word) => text.includes(word));
        })
        .sort((a, b) => exact(b.name) - exact(a.name)),
    }))
    .filter((group) => group.items.length)
    .sort((a, b) => exact(b.items[0].name) - exact(a.items[0].name));
}
