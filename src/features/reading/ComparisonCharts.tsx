import { ChartOverlay } from './ChartOverlay';
import { ButtonRow } from '../../components/ButtonRow';
import { useState } from 'react';
import { useViewOption } from '../../app/chartReload';
import { Maximize2 } from 'lucide-react';
import type { Sky } from '../../astrology/sky';
import { Modal } from '../../components/Modal';
import { describeBirth, type Birth } from '../birth/birth';
import { useNames } from '../charts/names';
import { Diagram } from '../reports/ReportSections';

type Props = {
  first: Sky;
  second: Sky;
  births: [Birth, Birth];
  hidden: boolean;
};

export function ComparisonCharts({ first, second, births, hidden }: Props) {
  const labels = useNames();
  const [division, select] = useViewOption('division', 'D1');
  const [layered, layer] = useViewOption('overlay', false);
  const [zoom, enlarge] = useState<number | null>(null);
  const charts = [first, second];
  const names = births.map((birth, i) =>
    hidden ? (i === 0 ? 'First chart' : 'Second chart') : birth.name || describeBirth(birth),
  );
  return (
    <section aria-label={layered ? 'Overlaid charts' : 'Side by side charts'} className="chart-comparison">
      <ButtonRow
        label="Comparison view"
        items={['Side by side', 'Overlay']}
        value={layered ? 'Overlay' : 'Side by side'}
        set={(v) => layer(v === 'Overlay')}
      />
      {layered ? (
        <ChartOverlay first={first} second={second} names={names} initial={division} />
      ) : (
        <>
          <fieldset className="segments" aria-label="Comparison division">
            {(['D1', 'D9'] as const).map((id) => (
              <button key={id} type="button" aria-pressed={division === id} onClick={() => select(id)}>
                {labels.title(id)}
              </button>
            ))}
          </fieldset>
          <div className="pair-diagrams">
            {charts.map((data, i) => (
              <div className="chart-preview" key={i === 0 ? 'first' : 'second'}>
                <button type="button" aria-haspopup="dialog" onClick={() => enlarge(i)}>
                  <span className="sr-only">
                    Enlarge {i === 0 ? 'first' : 'second'} {division} chart ·{' '}
                  </span>
                  <span>{names[i]}</span>
                  <Maximize2 />
                </button>
                <Diagram data={data} id={division} style="North Indian" />
              </div>
            ))}
          </div>
        </>
      )}
      {zoom !== null && (
        <Modal title={names[zoom]} close={() => enlarge(null)}>
          <div className="chart-zoom">
            <Diagram data={charts[zoom]} id={division} style="North Indian" />
            <button className="text-btn wide" type="button" onClick={() => enlarge(1 - zoom)}>
              {zoom === 0 ? 'Show second chart' : 'Show first chart'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
