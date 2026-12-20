export const sections = [
  'Charts',
  'Positions',
  'Panchang',
  'Strengths',
  'Dashas',
  'Transits',
  'Matching',
  'Yogas and Doshas',
];
export const presets: Record<string, string[]> = {
  'One-page chart': ['Charts', 'Positions'],
  'Detailed Kundli': sections.slice(0, 5),
  'Divisional charts': ['Charts'],
  Dashas: ['Dashas'],
  Transits: ['Transits'],
  Panchang: ['Panchang'],
  Matching: ['Matching'],
  'Yogas and Doshas': ['Yogas and Doshas'],
};
