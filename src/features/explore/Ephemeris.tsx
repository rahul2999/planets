import { Models } from './Models';
import { spatial, type Sky } from '../../astrology/sky';
import { Month } from '../panchang/Month';
import { Grid } from '../reports/ReportSections';
export function Ephemeris({ data }: { data: Sky }) {
  return (
    <>
      <Models data={data} />
      <section className="panel report">
        <h2>Planet positions and motion</h2>
        <p>
          {data.settings.topocentric ? 'Topocentric' : 'Geocentric'} ·{' '}
          {data.settings.geometric ? 'Geometric' : 'Apparent'} · Angles in degrees. Distances in astronomical
          units. Rates use five minutes on each side. The nodes have no physical distance.
        </p>
        <Grid
          title="At chart time"
          headers={['Body', 'Longitude', 'Latitude', 'AU', 'Lon/day', 'Lat/day', 'AU/day']}
          rows={spatial(data).map((r) => [
            r.body,
            ...[r.longitude, r.latitude, r.au, r.longitudeRate, r.latitudeRate, r.auRate].map((x) =>
              x.toFixed(7),
            ),
          ])}
        />
      </section>
      <section className="panel report">
        <h2>Monthly calendar</h2>
        <Month at={data.at} site={data.site} settings={data.settings} />
      </section>
    </>
  );
}
