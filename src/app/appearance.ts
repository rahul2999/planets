import { chartBodies } from '../astrology/chart';
import { languages, type Language } from '../features/charts/names';
import type { StorageAccess } from './session';
export const palette = [
  'canvas',
  'paper',
  'ink',
  'muted',
  'accent',
  'brass',
  'grid',
  'rule',
  'wash',
  'action',
  'contrast',
  'sky',
  'zodiac',
  'focus',
  'skyline',
  'daylight',
  'day-label',
  'day-hover',
  'high',
  'low',
  'friend',
  'friend-text',
  'enemy',
  'enemy-text',
  ...chartBodies.map((b) => b.name),
];
export const textSize = { min: 50, max: 125, step: 5 };
export const themes = ['System', 'Light', 'Dark'] as const;
export const tableFonts = ['System', 'Serif', 'Mono'] as const;
export const rowSpacings = ['Compact', 'Standard', 'Roomy'] as const;
export type Appearance = {
  theme: (typeof themes)[number];
  tableFont: (typeof tableFonts)[number];
  spacing: (typeof rowSpacings)[number];
  stripes: boolean;
  outer: boolean;
  scale: number;
  language: Language;
  light: Record<string, string>;
  dark: Record<string, string>;
  heading: string;
};
export const standard: Appearance = {
  theme: 'System',
  tableFont: 'System',
  spacing: 'Standard',
  stripes: false,
  outer: true,
  scale: 100,
  language: 'English',
  light: {},
  dark: {},
  heading: '',
};
export const key = 'planets.appearance.1';
function safeColors(raw: Record<string, unknown>) {
  const colors: Record<string, string> = {};
  for (const name of palette) {
    const v = raw?.[name];
    if (typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v)) colors[name] = v;
  }
  return colors;
}
export function loadAppearance(store: StorageAccess): Appearance {
  try {
    const raw = JSON.parse(store.getItem(key) ?? 'null');
    if (!raw) return standard;
    return {
      theme: themes.includes(raw.theme) ? raw.theme : standard.theme,
      tableFont: tableFonts.includes(raw.tableFont) ? raw.tableFont : standard.tableFont,
      spacing: rowSpacings.includes(raw.spacing) ? raw.spacing : standard.spacing,
      stripes: raw.stripes === true,
      outer: raw.outer !== false,
      scale:
        Number.isInteger(raw.scale) && raw.scale >= textSize.min && raw.scale <= textSize.max
          ? raw.scale
          : 100,
      language: languages.includes(raw.language) ? raw.language : 'English',
      light: safeColors(raw.light),
      dark: safeColors(raw.dark),
      heading: typeof raw.heading === 'string' ? raw.heading.slice(0, 200) : '',
    };
  } catch {
    return standard;
  }
}
export function variables(colors: Record<string, string>) {
  return Object.fromEntries(Object.entries(colors).map(([name, color]) => ['--' + name, color]));
}

export function isDark(theme: Appearance['theme'], systemDark: boolean) {
  return theme === 'System' ? systemDark : theme === 'Dark';
}

export function tableOptions(settings: Appearance) {
  return {
    'data-table-font': settings.tableFont,
    'data-spacing': settings.spacing,
    'data-stripes': settings.stripes,
  };
}
