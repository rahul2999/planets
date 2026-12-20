import { createContext, useContext, useEffect, type Dispatch, type SetStateAction } from 'react';
import { options, type Division } from '../astrology/divisions';
import { styles, type Style } from '../features/charts/layout';
import { sections, presets } from '../features/reports/presets';
import { validBirth, type Birth } from '../features/birth/birth';
import { directory, type Destination } from '../features/reading/destinations';
import type { ChartChoice } from '../features/reading/comparison';

const key = 'planets.open-chart.1';

type View = {
  destination: Destination;
  references: Partial<Record<Division, number>>;
  planet: number;
  partnerId: string;
  manual: Birth | null;
  division: 'D1' | 'D9';
  tamil: boolean;
  swap: boolean;
  report: string;
  sections: string[];
  divisions: Division[];
  format: Style;
  paper: string;
  landscape: boolean;
  reportDate: string;
  reverseReport: boolean;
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

export function openView(other?: ChartChoice): ReadingView {
  if (!other) return {};
  return {
    destination: { tab: 'Compare' },
    ...('id' in other ? { partnerId: other.id } : { partnerId: '', manual: other.birth }),
  };
}

type Snapshot = {
  chart: ChartChoice | null;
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
    planet: typeof planet === 'number' && Number.isInteger(planet) && planet >= 0 && planet < 9 ? planet : 0,
    partnerId: typeof input.partnerId === 'string' ? input.partnerId : undefined,
    manual: validBirth(input.manual) ? input.manual : null,
    division: input.division === 'D9' ? 'D9' : 'D1',
    tamil: input.tamil === true,
    swap: input.swap === true,
    report:
      typeof input.report === 'string' && (Object.hasOwn(presets, input.report) || input.report === 'Custom')
        ? input.report
        : undefined,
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
  };
}

export function readChartReload(): Snapshot | undefined {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (location.hash !== '#charts' || nav?.type !== 'reload') return;
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    const { chart, hidden, view, scroll } = JSON.parse(raw);
    let source: ChartChoice | null = null;
    if (typeof chart?.id === 'string' && chart.id) source = { id: chart.id };
    else if (validBirth(chart?.birth)) source = { birth: chart.birth };
    else if (chart !== null) return;
    return {
      chart: source,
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
) {
  useEffect(() => {
    try {
      sessionStorage.removeItem(key);
    } catch {
      return;
    }
    if (!active) return;
    const save = (event: PageTransitionEvent) => {
      if (event.persisted || location.hash !== '#charts') return;
      const chart = id ? { id } : record ? { birth: record } : null;
      const snapshot: Snapshot = { chart, hidden, view, scroll: window.scrollY };
      try {
        sessionStorage.setItem(key, JSON.stringify(snapshot));
      } catch {
        /* Storage may be disabled. */
      }
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [active, record, id, hidden, view]);
}
