import { sahams } from '../../astrology/sahams';
import { position, mansion, type Sky } from '../../astrology/sky';
import { Grid } from '../reports/ReportSections';
export function Sahams({ data }: { data: Sky }) {
  const rows = sahams(data);
  return (
    <details>
      <summary>Tajaka Sahams · {rows.length ? (rows[0].daylight ? 'Day' : 'Night') : 'Unavailable'}</summary>
      {rows.length ? (
        <>
          <p>
            The formula follows local daylight. Add 30° when the third point falls outside the forward arc
            from the second to the first. These are traditional chart positions. They do not predict events.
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
  );
}
