import { createContext, useContext, useEffect, type Dispatch, type SetStateAction } from 'react';
import { chartBodies } from '../astrology/chart';
import { options, type Division } from '../astrology/divisions';
import { styles, type Style } from '../features/charts/layout';
import { sections, presets } from '../features/reports/presets';
import { validBirth, type Birth } from '../features/birth/birth';
import { directory, type Destination } from '../features/reading/destinations';
import type { ChartChoice, HomePair } from '../features/reading/comparison';

const key = 'planets.open-chart.1';

export type TransitBase = 'Transit Lagna' | 'Birth reference' | number;
type View = {
  transitBase: TransitBase;
  birthClock: boolean;
  transitAt: number | null;
  transitOrigin: number;
  destination: Destination;
  references: Partial<Record<Division, number>>;
  planet: number;
  partnerId: string;
  manual: Birth | null;
  division: 'D1' | 'D9';
  eightKarakas: boolean;
  overlay: boolean;
  overlayFirst: Division;
  overlaySecond: Division;
  overlayReverse: boolean;
  tamil: boolean;
  swap: boolean;
  report: string;
  reportSection: string;
  predictionView: 'Standouts' | 'Dashas' | 'Life areas' | 'All planets';
  areaHouse: number;
  outlookAt: number | null;
  sections: string[];
  divisions: Division[];
  format: Style;
  paper: string;
  landscape: boolean;
  reportDate: string;
  reverseReport: boolean;
  comparisonReport: boolean;
  profileHouse: number;
  yogaDivision: Division;
};
export type ReadingView = Partial<View>;
export const ViewContext = createContext<[ReadingView, Dispatch<SetStateAction<ReadingView>>] | null>(null);

export function useViewOption<K extends keyof View>(key: K, fallback: View[K]) {
  const context = useContext(ViewContext);
  if (!context) throw Error('A chart view is required.');
  const [view, update] = context;
  const set = (value: View[K]) => update((old) => ({ ...old, [key]: value }));
  return [view[key] ?? fallback, set] as const;
}

function choice(input: unknown): ChartChoice | null {
  if (!input || typeof input !== 'object') return null;
  if ('id' in input && typeof input.id === 'string' && input.id) return { id: input.id };
  return 'birth' in input && validBirth(input.birth) ? { birth: input.birth } : null;
}

type Snapshot = {
  chart: ChartChoice | null;
  pair: HomePair;
  comparison: ReadingView;
  hidden: boolean;
  view: ReadingView;
  scroll: number;
};

// Match the navigation directory instead of trusting tab and tool names from storage.
function restoreView(input: ReadingView): ReadingView {
  const dest = input.destination;
  const destination = directory
    .flatMap((group) => group.items)
    .find(
      (item) =>
        item.tab === dest?.tab &&
        item.tool === dest.tool &&
        item.sign === dest.sign &&
        item.planetary === dest.planetary &&
        item.anchor === dest.anchor,
    );
  const references: View['references'] = {};
  for (const division of options) {
    const index = input.references?.[division];
    if (typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < 12)
      references[division] = index;
  }
  const planet = input.planet;
  return {
    destination,
    references,
    planet:
      typeof planet === 'number' && Number.isInteger(planet) && planet >= 0 && planet < chartBodies.length
        ? planet
        : 0,
    partnerId: typeof input.partnerId === 'string' ? input.partnerId : undefined,
    manual: validBirth(input.manual) ? input.manual : null,
    division: input.division === 'D9' ? 'D9' : 'D1',
    eightKarakas: input.eightKarakas === true,
    overlay: input.overlay === true,
    overlayFirst: options.find((d) => d.startsWith('D') && d === input.overlayFirst),
    overlaySecond: options.find((d) => d.startsWith('D') && d === input.overlaySecond),
    overlayReverse: input.overlayReverse === true,
    tamil: input.tamil === true,
    swap: input.swap === true,
    report:
      typeof input.report === 'string' && (Object.hasOwn(presets, input.report) || input.report === 'Custom')
        ? input.report
        : undefined,
    areaHouse:
      typeof input.areaHouse === 'number' &&
      Number.isInteger(input.areaHouse) &&
      input.areaHouse >= 1 &&
      input.areaHouse <= 12
        ? input.areaHouse
        : 10,
    predictionView:
      input.predictionView === 'Life areas' ||
      input.predictionView === 'Dashas' ||
      input.predictionView === 'All planets'
        ? input.predictionView
        : 'Standouts',
    outlookAt:
      typeof input.outlookAt === 'number' && Number.isSafeInteger(input.outlookAt) ? input.outlookAt : null,
    reportSection: sections.find((s) => s === input.reportSection) ?? 'All',
    sections: Array.isArray(input.sections)
      ? [...new Set(input.sections.filter((s) => sections.includes(s)))]
      : undefined,
    divisions: Array.isArray(input.divisions)
      ? [...new Set(input.divisions.filter((id) => options.includes(id)))]
      : undefined,
    format: styles.find((s) => s === input.format),
    paper: input.paper === 'Letter' ? 'Letter' : 'A4',
    landscape: input.landscape === true,
    reportDate:
      typeof input.reportDate === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(input.reportDate) &&
      Number.isFinite(Date.parse(input.reportDate))
        ? input.reportDate
        : undefined,
    reverseReport: input.reverseReport === true,
    comparisonReport: input.comparisonReport === true,
    yogaDivision: options.find((d) => d.startsWith('D') && d === input.yogaDivision) ?? 'D1',
    birthClock: input.birthClock === true,
    transitAt:
      typeof input.transitAt === 'number' &&
      input.transitAt >= Date.UTC(1899, 11, 31) &&
      input.transitAt < Date.UTC(2101, 0, 2)
        ? input.transitAt
        : null,
    transitBase:
      input.transitBase === 'Birth reference' ||
      (typeof input.transitBase === 'number' &&
        Number.isInteger(input.transitBase) &&
        input.transitBase >= 0 &&
        input.transitBase < 12)
        ? input.transitBase
        : 'Transit Lagna',
    transitOrigin:
      typeof input.transitOrigin === 'number' &&
      Number.isInteger(input.transitOrigin) &&
      input.transitOrigin >= 0 &&
      input.transitOrigin < chartBodies.length
        ? input.transitOrigin
        : -1,
    profileHouse:
      typeof input.profileHouse === 'number' &&
      Number.isInteger(input.profileHouse) &&
      input.profileHouse >= 1 &&
      input.profileHouse <= 12
        ? input.profileHouse
        : 1,
  };
}

export function readChartReload(): Snapshot | undefined {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!['#charts', '#charts/pair', '#compare'].includes(location.hash) || nav?.type !== 'reload') return;
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    const { chart, hidden, view, scroll, pair, comparison } = JSON.parse(raw);
    const source = choice(chart);
    if (chart !== null && !source) return;
    return {
      chart: source,
      pair: [choice(pair?.[0]), choice(pair?.[1])],
      comparison: restoreView(comparison ?? {}),
      hidden: hidden === true,
      view: restoreView(view),
      scroll: Number.isFinite(scroll) && scroll > 0 ? scroll : 0,
    };
  } catch {
    // A corrupt or unavailable tab store must not block opening Charts.
  }
}

// Keep only the active page. A saved chart needs just its ID and the live sky needs no coordinates.
export function useChartReload(
  active: boolean,
  record: Birth | null,
  id: string | undefined,
  hidden: boolean,
  view: ReadingView,
  pair: HomePair,
  comparison: ReadingView,
) {
  useEffect(() => {
    try {
      sessionStorage.removeItem(key);
    } catch {
      return;
    }
    if (!active) return;
    const save = (event: PageTransitionEvent) => {
      if (event.persisted || !['#charts', '#charts/pair', '#compare'].includes(location.hash)) return;
      const chart = id ? { id } : record ? { birth: record } : null;
      const snapshot: Snapshot = { chart, hidden, view, pair, comparison, scroll: window.scrollY };
      try {
        sessionStorage.setItem(key, JSON.stringify(snapshot));
      } catch {
        /* Storage may be disabled. */
      }
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [active, record, id, hidden, view, pair, comparison]);
}
