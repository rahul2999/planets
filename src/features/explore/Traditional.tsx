import { useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { type Sky, planets, position, nakshatraLabel } from '../../astrology/sky';
import { historicalLongitudes, makaranda, type MandaMethod } from '../../astrology/makaranda';
import { QuickTransit } from '../timing/QuickTransit';
import { Grid } from '../reports/ReportSections';

export function Traditional({ data }: { data: Sky }) {
  const [show, toggle] = useState(false);
  const [method, choose] = useState<MandaMethod>('Epicycles');
  const model = show ? historicalLongitudes(data.at, method) : undefined;
  return (
    <>
      <button type="button" className="text-btn" aria-expanded={show} onClick={() => toggle(!show)}>
        {show ? 'Close traditional chart' : 'Surya Siddhanta · Makaranda'}
      </button>
      {model && (
        <>
          <h3>Traditional chart · reconstruction</h3>
          <p>
            Generalized Makaranda · {model.elapsed.toFixed(5)} days from the Kali epoch, Ujjain mean time.
            Uses traditional sidereal positions and mean nodes. No additional ayanamsa is subtracted.
          </p>
          <ButtonRow
            caption
            label="Manda correction"
            items={['Epicycles', 'Tables'] as const}
            value={method}
            set={choose}
          />
          <p>
            {method === 'Tables'
              ? 'Interpolated Makaranda samples for Mars through Saturn. The Sun and Moon use finer rounding.'
              : 'Surya Siddhanta epicycle sizes with corrections rounded to arcminutes.'}{' '}
            The same Shighra formula applies in both modes.
          </p>
          <QuickTransit
            label="Traditional chart"
            live={{ ...data, longitudes: model.longitudes, speed: model.speed }}
          />
          <p>
            The house frame keeps your chart’s Lagna. The planetary corrections are reconstructed. Results may
            differ from printed Panchangas.
          </p>
          <Grid
            title="Traditional positions"
            headers={['Body', 'Position', 'Nakshatra']}
            rows={model.longitudes.map((x, i) => [planets[i], position(x), nakshatraLabel(x)])}
          />
          <details>
            <summary>Check the corrections</summary>
            <p>
              The half Shighra step sets the angle for Manda. Add Manda and the final Shighra to the original
              mean. The Sun and Moon use Manda alone. All values are degrees.
            </p>
            <Grid
              title="Three stages"
              headers={['Body', 'Mean', '½ Shighra', 'Manda', 'Shighra', 'Final']}
              rows={model.rows.map((r, i) => [
                planets[i],
                ...[r.mean, r.half, r.slow, r.last, r.longitude].map((x) => x.toFixed(5)),
              ])}
            />
            <Grid
              title="Mars · worked examples"
              headers={['Ujjain date', 'Printed', 'Epicycles', 'Tables']}
              rows={marsChecks}
            />
            <p>
              Signed differences from published longitudes, in arcminutes. The same model can be closer on one
              date and farther away on another. These examples do not establish accuracy for other dates.
            </p>
          </details>
        </>
      )}
    </>
  );
}

const marsChecks = (
  [
    ['15 May 1612', 1721500, 334 + 49 / 60 + 34 / 3600],
    ['14 Nov 2013', 1868145, 142 + 2 / 60 + 24 / 3600],
  ] as const
).map(([date, elapsed, printed]) => [
  date,
  printed.toFixed(4) + '°',
  ...(['Epicycles', 'Tables'] as const).map((method) => {
    const diff = (makaranda(elapsed, method).rows[2].longitude - printed) * 60;
    return (diff > 0 ? '+' : '') + diff.toFixed(2) + '′';
  }),
]);
