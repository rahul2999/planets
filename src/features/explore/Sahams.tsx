import { fortune, sahams } from '../../astrology/sahams';
import { position, mansion, type Sky } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
export function Sahams({ data }: { data: Sky }) {
  const rows = sahams(data);
  return (
    <>
      <Grid
        title="Fortuna and Punya Saham"
        headers={['Light', 'Fortuna', 'Punya', 'Punya adds', 'Fortuna formula']}
        rows={[true, false].map((day) => {
          const r = fortune(data, day);
          return [
            (day ? 'Day' : 'Night') + (rows[0]?.daylight === day ? ' · chart' : ''),
            position(r.fortuna),
            position(r.punya),
            r.correction ? '+30°' : '—',
            day ? 'Lagna + Moon − Sun' : 'Lagna + Sun − Moon',
          ];
        })}
      />
      <p>
        Day runs from local sunrise to sunset. Only Punya adds 30° when Lagna falls outside the forward arc
        from Sun to Moon by day or Moon to Sun by night.
        {!rows.length && ' Solar times unavailable. Neither row is selected.'}
      </p>
      <details>
        <summary>
          Tajaka Sahams · {rows.length ? (rows[0].daylight ? 'Day' : 'Night') : 'Unavailable'}
        </summary>
        {rows.length ? (
          <>
            <p>
              All Sahams follow local daylight. Add 30° when the third point falls outside the forward arc
              from the second to the first.
            </p>
            <Grid
              title="36 Sahams"
              headers={['Saham', 'Position', 'Star', 'Formula', 'Correction']}
              rows={rows.map((r) => [
                r.name,
                position(r.angle),
                mansion(r.angle).name,
                r.formula,
                r.correction ? '+30°' : '—',
              ])}
            />
          </>
        ) : (
          <p>No usable local sunrise and sunset for this chart.</p>
        )}
      </details>
    </>
  );
}
