// Positions are invented for this example. Angles start at 0° Aries.
export const signs = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];
export const rising = 1; // Taurus

export function locate(arcMinutes: number, firstSign: number) {
  if (
    !Number.isInteger(arcMinutes) ||
    arcMinutes < 0 ||
    arcMinutes >= 360 * 60 ||
    !Number.isInteger(firstSign) ||
    firstSign < 0 ||
    firstSign >= 12
  ) {
    throw new RangeError('Invalid position or rising sign');
  }
  const index = Math.floor(arcMinutes / 1800);
  const degrees = Math.floor(arcMinutes / 60) % 30;
  const minutes = String(arcMinutes % 60).padStart(2, '0');
  return {
    sign: signs[index],
    index,
    position: degrees + '° ' + minutes + '′',
    house: ((index - firstSign + 12) % 12) + 1,
    angle: (arcMinutes - firstSign * 1800) / 60,
  };
}

const entries = [
  ['Sun', '☉', 4, 12, 24, 'What makes a place feel like home to you?'],
  ['Moon', '☽', 11, 18, 7, 'Which friendships give you room to be yourself?'],
  ['Mars', '♂', 2, 8, 36, 'What do you feel most driven to protect?'],
  ['Mercury', '☿', 5, 2, 19, 'How do you turn a playful idea into something tangible?'],
  ['Jupiter', '♃', 8, 21, 5, 'What have you learned from sharing resources?'],
  ['Venus', '♀', 3, 9, 42, 'How do you show affection in everyday conversations?'],
  ['Saturn', '♄', 10, 6, 51, 'What skill are you willing to spend years developing?'],
  ['Rahu', '☊', 1, 15, 12, 'What side of yourself are you curious to explore?'],
  ['Ketu', '☋', 7, 15, 12, 'Which expectations could you let go of in a partnership?'],
] as const;

export const sample = entries.map(([name, symbol, sign, degree, minute, prompt]) => ({
  name,
  symbol,
  prompt,
  ...locate((sign * 30 + degree) * 60 + minute, rising),
}));

export const chartBodies = [
  ...sample,
  { name: 'Uranus', symbol: '♅' },
  { name: 'Neptune', symbol: '♆' },
  { name: 'Pluto', symbol: '♇' },
] as const;

export type Placement = ReturnType<typeof locate> & {
  name: (typeof chartBodies)[number]['name'];
  symbol: (typeof chartBodies)[number]['symbol'];
  prompt: string;
  retrograde?: boolean;
};
