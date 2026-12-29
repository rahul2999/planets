export const sections = [
  'Overview',
  'Charts',
  'Positions',
  'Houses',
  'Special points',
  'Sahams',
  'Panchang',
  'Strengths',
  'Dashas',
  'Yogas and Doshas',
  'Transits',
  'Matching',
];

export const presets: Record<string, string[]> = {
  'One-page chart': ['Charts', 'Positions'],
  'Detailed Kundli': sections.filter((s) => s !== 'Transits' && s !== 'Matching'),
  'Special points': ['Special points'],
  Houses: ['Houses'],
  Sahams: ['Sahams'],
  'Divisional charts': ['Charts'],
  Dashas: ['Dashas'],
  Transits: ['Transits'],
  Panchang: ['Panchang'],
  Matching: ['Matching'],
  'Yogas and Doshas': ['Yogas and Doshas'],
};
