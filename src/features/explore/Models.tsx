import { Traditional } from './Traditional';
import { useState, useEffect, useMemo } from 'react';
import { ephemeris } from '../../astrology/drik';
import { type Sky, difference, position, planets, nakshatraLabel } from '../../astrology/sky';
import { QuickTransit } from '../timing/QuickTransit';
import { Grid } from '../reports/ReportSections';

type Model = ReturnType<typeof ephemeris>;
export function Models({ data }: { data: Sky }) {
  const [open, set] = useState(false);
  const [model, load] = useState<Model>();
  const [error, fail] = useState(false);
  useEffect(() => {
    if (!open || model) return;
    fail(false);
    try {
      const worker = new Worker(new URL('../../workers/drik.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data: bytes }) => {
        try {
          const evaluate = ephemeris(bytes);
          load(() => evaluate);
        } catch {
          fail(true);
        }
      };
      worker.onerror = () => fail(true);
      worker.postMessage(new URL('./de440.bin', document.baseURI).href);
      return () => worker.terminate();
    } catch {
      fail(true);
    }
  }, [open, model]);
  const result = useMemo(() => {
    if (model && open) {
      try {
        return model(data);
      } catch {
        return null;
      }
    }
  }, [model, data, open]);
  return (
    <section className="panel report">
      <h2>Planetary models</h2>
      <p>
        Compare this chart with NASA/JPL DE440s. The other tools keep their current settings. The same file
        covers every chart from 1900 to 2100.
      </p>
      <button type="button" className="text-btn" aria-expanded={open} onClick={() => set(!open)}>
        {open ? 'Close Drik chart' : model ? 'Show Drik chart' : 'Load Drik chart · 20 MB'}
      </button>
      {open &&
        (error || result === null ? (
          <p role="alert">Could not read the model. Check the site files and chart date.</p>
        ) : !result ? (
          <p role="status">Loading local ephemeris…</p>
        ) : (
          <>
            <QuickTransit label="Drik chart" live={result} />
            <Grid
              title="Drik · difference from chart"
              headers={['Body', 'Drik position', 'Change']}
              rows={planets
                .slice(0, 7)
                .map((name, i) => [
                  name,
                  position(result.longitudes[i]) + ' · ' + nakshatraLabel(result.longitudes[i]),
                  (difference(result.longitudes[i], data.longitudes[i]) * 3600).toFixed(2) + '″',
                ])}
            />
            <p>
              {data.settings.zodiac} · {data.settings.geometric ? 'Geometric' : 'Apparent'} ·{' '}
              {data.settings.topocentric ? 'Topocentric' : 'Geocentric'}. Mars, Jupiter and Saturn use system
              barycentres. The horizon and lunar nodes use the original chart calculations.
            </p>
          </>
        ))}
      <div>
        <Traditional data={data} />
      </div>
    </section>
  );
}
