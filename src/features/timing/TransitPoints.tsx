import { useState } from 'react';
import { signs } from '../../astrology/chart';
import { planets, type Sky } from '../../astrology/sky';
import { transitBindus } from '../../astrology/transitBindus';
import { pointReading, savBenchmark, bavMidpoint } from '../reading/scoreReadings';
import { ButtonRow } from '../../components/ButtonRow';
import { houseThemes } from '../reading/houseThemes';
import { Grid } from '../reports/ReportSections';

export function TransitPoints({
  data,
  live,
  major,
  origin,
  set,
}: {
  data: Sky;
  live: Sky;
  major?: number;
  origin: number;
  set: (i: number) => void;
}) {
  const [planet, pick] = useState('Saturn');
  const body = planets.indexOf(planet);
  const { total, sign, bases, points } = transitBindus(data, live, body, major);
  const own = points[body];
  const compare = (n: number, ref: number) => (n === ref ? 'at' : n > ref ? 'above' : 'below');
  return (
    <>
      <ButtonRow label="Ashtakavarga transit" value={planet} items={planets} set={pick} />
      <p role="status">
        <strong>
          {planet} in {sign}
        </strong>{' '}
        ·{' '}
        {own ? (
          <>
            BAV {own.sources.length}/8, {compare(own.sources.length, bavMidpoint)} the midpoint of 4.
          </>
        ) : (
          'Nodes have no separate BAV.'
        )}{' '}
        SAV {total}, {compare(total, savBenchmark)} the usual benchmark of 28.
      </p>
      <p>
        {pointReading(body, own?.sources.length, total)} Choose a reference to count houses in the transit
        table above. The sign and its points stay fixed.
      </p>
      <div className="bindu-views">
        {bases.map((b) =>
          b ? (
            <button
              type="button"
              key={b.label}
              aria-pressed={origin === b.index}
              onClick={() => set(b.index)}
            >
              <strong>
                {b.label} · {signs[b.origin]} → H{b.house}
              </strong>
              <span>{houseThemes[b.house - 1]}</span>
              {own && (
                <small>
                  {b.contributes === undefined
                    ? 'Nodes do not contribute points'
                    : b.contributes
                      ? 'Adds one Bindu to ' + planet
                      : 'Adds no Bindu to ' + planet}
                </small>
              )}
            </button>
          ) : (
            <p key="outside">No active Mahadasha within the displayed cycle.</p>
          ),
        )}
      </div>
      <p>
        All three views use the {sign} points below. Trikona subtracts the smallest score in each trine.
        Ekadhipatya then checks pairs of signs with one lord. Reduced scores are used for Pinda.
      </p>
      <Grid
        title={sign + ' contributions and reductions'}
        headers={['Planet', 'Raw', 'Trikona', 'Ekadhipatya', 'Contributors']}
        rows={[...points]
          .sort((a, b) => Number(b.name === planet) - Number(a.name === planet))
          .map((r) => [
            r.name,
            String(r.sources.length),
            String(r.trine),
            String(r.final),
            r.sources.join(', ') || 'None',
          ])}
      />
    </>
  );
}
