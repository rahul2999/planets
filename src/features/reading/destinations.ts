import { planetarySystems } from '../../astrology/planetaryPeriods';
import { signChoices, type SignChoice } from '../../astrology/signSystems';
export const tabs = [
  'Charts',
  'Summary',
  'Timing',
  'Predictions',
  'Analysis',
  'Profile',
  'Panchang',
  'Reports',
  'Positions',
  'Explore',
] as const;
export type Tab = (typeof tabs)[number];
export const extras = {
  Divisions: 'Custom D-N, nested charts and alternative methods',
  Strengths: 'Vimsopaka, Amsa rulers, Avasthas, aspects and Argala',
  Dashas: 'Planetary periods, Tithi, starting stars, transits and event charts',
  'Rasi Dashas': 'Compare sign periods, track transits and cast entry charts',
  Nakshatras: 'Star explorer, Padas, deities, Tara Bala, periods, Latta and aspects',
  Gochar: 'Transit calendar, overlays, Tara and Vedha',
  Events: 'Returns, eclipses, ingresses, Saham searches and swearing-in terms',
  'Historical chart': 'Julian or Gregorian dates, 5400 BCE to 5400 CE',
  Ephemeris: 'Drik, JPL DE440s, Surya Siddhanta, Makaranda, monthly positions, Panchang and transits',
  'Special points': 'Gulika, Hora, Sahams, Tara and Latta',
  'Special degrees': 'Mrityu Bhaga, Pushkara Bhaga and Drekkana images',
  Chakras: 'Sudarsana, Kota, Sarvatobhadra and annual diagrams',
  'Practice notes': 'Optional cultural context for six chart topics',
  References: 'Karakas, Nara Chakra, fingers, deities and divisional rulers',
  'KP & Prasna': 'Nadyamsas, Nadi names, star lords, sub-lords and numbered questions',
};
export type Tool = keyof typeof extras;
export const sections = {
  Analysis: [
    ['yoga-title', 'Yogas and Doshas', 'Matches, benefits and challenges'],
    ['power', 'Shadbala', 'Strength, Ishta, Kashta and Bhava Bala'],
    ['aspects', 'Aspects', 'Conjunctions and planetary relationships'],
    ['karakas', 'Chara Karakas', 'Seven or eight planets'],
    ['jaimini', 'Jaimini roles', 'Brahma, Rudra and Maheswara'],
    ['arudhas', 'Arudha Padas', 'House projections'],
    ['graha', 'Graha Arudhas', 'Primary and dual planet projections'],
    ['navatara', 'Navatara', 'Nine Taras, Nakshatras, planets and Padas'],
    ['bindus', 'Ashtakavarga', 'Bindus, reductions and Pindas'],
  ],
  Positions: [
    ['places', 'Planetary positions', 'Longitude, motion, Nakshatra and Pada'],
    ['houses', 'Bhava Chalit', 'House cusps and placements'],
    ['all-vargas', 'All divisions', 'Compare signs across Vargas'],
  ],
  Timing: [
    ['periods', 'Quick transits', 'Current sky and timeline notes'],
    ['vimshottari', 'Vimshottari', 'Current periods and subdivisions'],
    ['returns', 'Returns', 'Saturn and Jupiter return years, Rahu and Ketu reversals and major periods'],
    ['transit-finder', 'Transit finder', 'Contacts, retrogrades, Saturn cycles and stations'],
  ],
} as const;
export type Destination = { tab: Tab; anchor?: string; tool?: Tool; sign?: SignChoice; planetary?: string };
export type Navigate = (target: Destination) => void;
export const tools = Object.keys(extras) as Tool[];
type Entry = Destination & { name: string; description: string };
const guides: Record<Tab, string> = {
  Charts: 'Your chart stack, layout and first house',
  Summary: 'Birth chart at a glance',
  Timing: 'Quick transit chart, periods and transits',
  Analysis: 'Strengths, combinations and aspects',
  Predictions: 'Standout placements, life areas, period outlooks and challenges',
  Positions: 'Signs, degrees and houses',
  Panchang: 'Tithi, sunrise, Hora and Muhurta calendar',
  Profile: 'Read the twelve houses, their lords, aspects and placements',
  Reports: 'Detailed Kundli, house readings, special points, Sahams and PDF',
  Explore: 'Advanced chart tools',
};
export const directory: { name: string; items: Entry[] }[] = [
  { name: 'Overview', items: tabs.map((tab) => ({ tab, name: tab, description: guides[tab] })) },
  ...Object.keys(sections).map((key) => {
    const tab = key as keyof typeof sections;
    return {
      name: key,
      items: sections[tab].map(([anchor, name, description]) => ({ tab, anchor, name, description })),
    };
  }),
  {
    name: 'Advanced tools',
    items: tools.map((tool) => ({ tab: 'Explore', tool, name: tool, description: extras[tool] })),
  },
  {
    name: 'Planetary periods',
    items: planetarySystems.map((planetary) => ({
      tab: 'Explore',
      tool: 'Dashas',
      planetary,
      name: planetary,
      description: 'Planetary Dashas',
    })),
  },
  {
    name: 'Sign periods',
    items: signChoices.map((sign) => ({
      tab: 'Explore',
      tool: 'Rasi Dashas',
      sign,
      name: sign,
      description: 'Rasi Dashas',
    })),
  },
];
