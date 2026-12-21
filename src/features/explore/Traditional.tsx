import { useState } from 'react';
import { type Sky, planets, position, nakshatraLabel } from '../../astrology/sky';
import { historicalLongitudes } from '../../astrology/makaranda';
import { QuickTransit } from '../timing/QuickTransit';
import { Grid } from '../reports/ReportSections';

export function Traditional({ data }: { data: Sky }) {
  const [show, toggle] = useState(false);
  const model = show ? historicalLongitudes(data.at) : undefined;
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
            <p>
              With the published day count for 15 May 1612, this method gives Mars at 334.732°. The printed
              example gives 334.826°. That difference can change a high division near a boundary.
            </p>
          </details>
        </>
      )}
    </>
  );
}
