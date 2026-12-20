import { planets } from '../astrology/sky';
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
  ...planets,
];
export const textSize = { min: 50, max: 125, step: 5 };
export type Appearance = {
  scale: number;
  language: Language;
  light: Record<string, string>;
  dark: Record<string, string>;
  heading: string;
};
export const standard: Appearance = { scale: 100, language: 'English', light: {}, dark: {}, heading: '' };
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
