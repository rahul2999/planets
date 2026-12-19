import { useEffect, useState } from 'react';
import type { Input } from '../../workers/changes';
import { planets } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
import { instant } from './EventChart';

export function Changes(props: Input) {
  const [active, open] = useState(false),
    [results, show] = useState<(number | undefined)[][]>();
  const { data, id, n, nested, mode, pattern, base } = props;
  useEffect(() => {
    if (!active) return;
    const worker = new Worker(new URL('../../workers/changes.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => show(e.data);
    worker.onerror = () => show([]);
    worker.postMessage({ data, id, n, nested, mode, pattern, base });
    return () => worker.terminate();
  }, [active, data, id, n, nested, mode, pattern, base]);
  return (
    <details onToggle={(e) => open(e.currentTarget.open)}>
      <summary>Time to change sign · Lagna and planets</summary>
      {results?.length ? (
        <Grid
          title="Sign boundaries"
          headers={['Point', 'Before', 'After']}
          rows={results.map((r, i) => [
            planets[i] ?? 'Lagna',
            ...r.map((t) =>
              t === undefined
                ? 'Outside search'
                : (t < props.data.at ? '−' : '+') +
                  Math.abs((t - props.data.at) / 60000).toFixed(2) +
                  ' min · ' +
                  instant(t, props.data.site.zone),
            ),
          ])}
        />
      ) : (
        <p>{results ? 'Could not calculate boundaries.' : 'Calculating…'}</p>
      )}
      <p>
        Times in {props.data.site.zone}. The search samples up to 12,000 steps each way. Brief reversals can
        be missed.
      </p>
    </details>
  );
}
