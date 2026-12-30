import { lazy, Suspense, useMemo } from 'react';
import { BirthTimes } from './BirthTimes';
import { JumpRow } from './JumpRow';
import { Summary } from './Summary';
import { Navigator } from './Navigator';
import { deltaT } from '../../astrology/deltaT';
import { Orbit, Settings2 } from 'lucide-react';
import type { Birth } from '../birth/birth';
import { type Place, findPlaces } from '../../locations/places';
import { birthWindow, utcLabel } from '../../locations/time';
import { useAtlas } from '../../locations/useAtlas';
import {
  bases,
  defaults,
  degrees,
  horizon,
  mansion,
  planets,
  position,
  sky,
  type Settings,
} from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { Almanac } from '../panchang/Almanac';
import type { RecordEntry } from '../library/library';
import { Details } from './Positions';
import { PersonalProfile } from './PersonalProfile';
import { useViewOption } from '../../app/chartReload';
import { Study } from './Study';
import { Timing } from '../timing/Timeline';
import { Profiles } from './Profiles';
import { options } from '../../astrology/divisions';
import { divide } from '../../astrology/varga';
import { References } from '../charts/References';
import { Workspace } from '../charts/Workspace';

const chartsTab = { tab: 'Charts' } as const;
const Predictions = lazy(() => import('../predictions/Predictions'));
const Explore = lazy(() => import('../explore/Explore'));
const Reports = lazy(() => import('../reports/Reports').then((m) => ({ default: m.Reports })));
function Unknown({ birth, site, start, end }: { birth: Birth; site: Place; start: number; end: number }) {
  const samples = useMemo(
    () => Array.from({ length: 25 }, (_, i) => sky(start + ((end - start) * i) / 24, site, birth.settings)),
    [start, end, site, birth.settings],
  );
  const possibilities = (values: string[]) => [...new Set(values)].join(' → ');
  return (
    <section className="panel report">
      <h2>{birth.precision === 'Unknown' ? 'Birth time unknown' : 'Possible placements'}</h2>
      <p>
        Sampled at 25 points across the interval. Brief changes can be missed. Enter a specific time for
        houses and divisional charts.
      </p>
      <dl>
        {birth.precision !== 'Unknown' && (
          <div>
            <dt>Lagna</dt>
            <dd>{possibilities(samples.map((s) => signs[Math.floor(s.asc / 30)]))}</dd>
          </div>
        )}
        <div>
          <dt>Moon star</dt>
          <dd>{possibilities(samples.map((s) => mansion(s.longitudes[1]).name))}</dd>
        </div>
        {planets.map((name, i) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{possibilities(samples.map((s) => signs[Math.floor(s.longitudes[i] / 30)]))}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>Division sensitivity</summary>
        <p>Changes among samples. High divisions can change between observations.</p>
        <dl>
          {options
            .filter((id) => id.startsWith('D'))
            .map((id) => {
              const labels = birth.precision === 'Unknown' ? planets : ['Lagna', ...planets];
              const changes = labels.filter(
                (label) =>
                  new Set(
                    samples.map((x) =>
                      Math.floor(
                        divide(label === 'Lagna' ? x.asc : x.longitudes[planets.indexOf(label)], id) / 30,
                      ),
                    ),
                  ).size > 1,
              );
              return (
                <div key={id}>
                  <dt>{id}</dt>
                  <dd>{changes.join(', ') || 'Stable in samples'}</dd>
                </div>
              );
            })}
        </dl>
      </details>
    </section>
  );
}

interface ReadingProps {
  birth: Birth;
  entries: RecordEntry[];
  hidden: boolean;
  updateEvents: (events: NonNullable<Birth['events']>) => void;
  setSettings: (settings: Settings) => void;
}

function Results({
  birth,
  entries,
  site,
  start,
  setSettings,
  hidden,
  updateEvents,
}: ReadingProps & { site: Place; start: number }) {
  const settings = birth.settings ?? defaults;
  const [manual] = useViewOption('manual', null);
  const [selectedId] = useViewOption('partnerId', manual ? '' : (entries[0]?.id ?? ''));
  const partnerId = entries.some((entry) => entry.id === selectedId) ? selectedId : '';
  const references = useViewOption('references', {});
  const [dest, go] = useViewOption('destination', chartsTab);
  const { tab } = dest;
  const data = useMemo(() => sky(start, site, settings), [start, site, settings]);
  const star = mansion(data.longitudes[1]);
  const delta = birth.precision === 'Approximate' ? 15 : 1;
  const ascendants = [-1, 1].map((dir) => horizon(start + dir * delta * 60000, site, settings).asc);
  const sensitive = ascendants.some((a) => Math.floor(a / 30) !== Math.floor(data.asc / 30));
  const near = (n: number, step: number) => Math.abs(n / step - Math.round(n / step)) * step < 2 / 60;
  const boundary = data.longitudes.some((n) => near(n, 30)) || near(data.longitudes[1], 360 / 108);
  return (
    <References stored={references} key={[start, site.lat, site.lon].join('/')}>
      {tab !== 'Timing' && (
        <button
          className="transit-shortcut text-btn no-print"
          type="button"
          onClick={() => go({ tab: 'Timing', anchor: 'periods' })}
        >
          <Orbit size={16} />
          Transits
        </button>
      )}
      <details className="settings">
        <summary>
          <Settings2 />
          {settings.zodiac} · {settings.trueNode ? 'True' : 'Mean'} nodes ·{' '}
          {utcLabel(birth.date, birth.time, start)}
        </summary>
        <div className="panel report">
          <div className="fields">
            <label>
              Ayanamsa
              <select
                value={settings.zodiac}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    zodiac: e.target.value as Settings['zodiac'],
                    custom: e.target.value === 'Custom' ? (settings.custom ?? 23.85709235) : undefined,
                  })
                }
              >
                {Object.keys(bases).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              Lunar nodes
              <select
                value={settings.trueNode ? 'true' : 'mean'}
                onChange={(e) => setSettings({ ...settings, trueNode: e.target.value === 'true' })}
              >
                <option value="mean">Mean</option>
                <option value="true">True</option>
              </select>
            </label>
          </div>
          {settings.zodiac === 'Deva-datta' && (
            <p>Giri convention · subtract 22′37″ from the Lahiri ayanamsa at this instant.</p>
          )}
          {settings.zodiac === 'Deva-datta (approx.)' && (
            <p>Legacy J2000 value of 23°39′. Choose Deva-datta for the Giri convention.</p>
          )}
          <Profiles data={data} set={setSettings} />
          <dl>
            {!hidden && (
              <>
                <div>
                  <dt>Coordinates</dt>
                  <dd>
                    {site.lat}°, {site.lon}°
                  </dd>
                </div>
                <div>
                  <dt>Birth zone</dt>
                  <dd>{site.zone}</dd>
                </div>
                <div>
                  <dt>UTC</dt>
                  <dd>{new Date(start).toISOString().slice(0, 19).replace('T', ' ')}</dd>
                </div>
                <div>
                  <dt>Julian day</dt>
                  <dd>{(2440587.5 + start / 86400000).toFixed(6)}</dd>
                </div>
              </>
            )}
            <div>
              <dt>ΔT · TT − UT1</dt>
              <dd>
                {deltaT((start - Date.UTC(2000, 0, 1, 12)) / 86400000).toFixed(2)} s
                {start >= Date.UTC(2026, 0, 1) ? ' · projected' : ''}
              </dd>
            </div>
            <div>
              <dt>Sidereal time</dt>
              <dd>{(data.sidereal / 15).toFixed(5)} h</dd>
            </div>
            <div>
              <dt>Ayanamsa</dt>
              <dd>
                {data.offset.toFixed(5)}° · {degrees(data.offset)}
              </dd>
            </div>
            <div>
              <dt>Ascendant</dt>
              <dd>{position(data.asc)}</dd>
            </div>
            <div>
              <dt>Moon</dt>
              <dd>
                {star.name} · Pada {star.pada} · {star.lord}
              </dd>
            </div>
          </dl>
          <p>
            Save or export JSON to keep these settings. Saving changes creates a separate copy. Historical
            time zones depend on the browser. Small time or position errors can change divisions near a
            boundary.
          </p>
        </div>
      </details>
      {birth.precision === 'Approximate' && (
        <p className="notice">Approximate time. Houses and higher divisions may change with the time.</p>
      )}
      {sensitive && (
        <p className="notice">The rising sign changes within {delta} minute(s) of the entered time.</p>
      )}
      {boundary && (
        <p className="notice">
          A planet is near a sign boundary or the Moon is near a Pada boundary. Small differences may change
          the result.
        </p>
      )}
      <Navigator dest={dest} go={go} />
      <div id="reading-top" />
      {(tab === 'Positions' || tab === 'Timing') && <JumpRow tab={tab} />}
      {tab === 'Explore' && (
        <Suspense fallback={<p>Preparing tools…</p>}>
          <Explore
            data={data}
            tool={dest.tool ?? 'Divisions'}
            sign={dest.sign}
            planetary={dest.planetary}
            go={go}
          />
        </Suspense>
      )}
      {tab === 'Charts' && <Workspace natal={data} />}
      {tab === 'Summary' && <Summary data={data} go={go} />}
      {tab === 'Predictions' && (
        <Suspense fallback={<p>Reading placements…</p>}>
          <Predictions data={data} go={go} />
        </Suspense>
      )}
      {tab === 'Profile' && <PersonalProfile data={data} />}
      {tab === 'Analysis' && <Study key={settings.zodiac + settings.trueNode} data={data} />}
      {tab === 'Timing' && (
        <Timing data={data} events={birth.events ?? []} update={hidden ? undefined : updateEvents} />
      )}
      {tab === 'Panchang' && (
        <section className="panel">
          <Almanac origins={data.longitudes} at={data.at} site={site} birth settings={data.settings} />
        </section>
      )}
      {tab === 'Reports' && (
        <Suspense fallback={<p>Preparing preview…</p>}>
          <Reports
            partnerId={partnerId}
            data={data}
            birth={birth}
            entries={entries}
            hidden={hidden}
            manual={manual ?? undefined}
          />
        </Suspense>
      )}
      {tab === 'Positions' && <Details data={data} approximate={birth.precision === 'Approximate'} />}
      {!hidden && (tab === 'Positions' || (birth.precision === 'Approximate' && tab === 'Charts')) && (
        <BirthTimes
          start={start - 15 * 60000}
          end={start + 15 * 60000}
          site={site}
          settings={settings}
          events={birth.events}
          update={updateEvents}
        />
      )}
    </References>
  );
}

export function Reading({ birth, entries, setSettings, hidden, updateEvents }: ReadingProps) {
  const atlas = useAtlas(!birth.site);
  const site =
    birth.site ?? findPlaces(birth.place).find((p) => p.name === birth.place) ?? atlas?.byName(birth.place);
  if (!site)
    return (
      <p className="notice">Choose Edit to confirm the birthplace and time zone for this earlier record.</p>
    );
  try {
    const { start, end } = birthWindow(birth, site);
    if (end !== start)
      return (
        <>
          {!hidden && (
            <BirthTimes
              start={start}
              end={end}
              site={site}
              settings={birth.settings}
              events={birth.events}
              update={updateEvents}
            />
          )}
          <Unknown birth={birth} site={site} start={start} end={end} />
        </>
      );
    return (
      <Results
        hidden={hidden}
        updateEvents={updateEvents}
        setSettings={setSettings}
        entries={entries}
        birth={birth}
        site={site}
        start={start}
      />
    );
  } catch (e) {
    return <p role="alert">{(e as Error).message} Choose Edit to correct the details.</p>;
  }
}
