import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import { bhriguBindu, sensitiveTypes } from '../../astrology/sensitive';
import { markers, referenceLongitude } from '../../astrology/yogatara';
import { stars, position, type Sky } from '../../astrology/sky';
import type { Crossing } from '../../astrology/crossings';
import { localClock } from '../../locations/step';
import { utcLabel } from '../../locations/time';

export function Crossings({
  mode,
  start,
  days,
  planet,
  data,
  zone,
  inspect,
}: {
  mode: string;
  start: number;
  days: number;
  planet: string;
  data: Sky;
  zone: string;
  inspect: (at: number, title: string) => void;
}) {
  const [marker, setMarker] = useState(13);
  const [kind, choose] = useState('All');
  const bindu = bhriguBindu(data.longitudes[1], data.longitudes[7]);
  const [rows, show] = useState<Crossing[]>();
  const [failed, fail] = useState(false);
  const [star, select] = useState('');
  const [quarter, pick] = useState('Any');
  const [limit, more] = useState(50);
  useEffect(() => {
    show(undefined);
    fail(false);
    let worker: Worker | undefined;
    const timer = setTimeout(() => {
      try {
        worker = new Worker(new URL('../../workers/crossings.ts', import.meta.url), { type: 'module' });
        worker.onmessage = (e: MessageEvent<Crossing[]>) => {
          show(e.data);
          worker?.terminate();
        };
        worker.onerror = () => fail(true);
        worker.postMessage({ start, days, planet, mode, bindu, marker, settings: data.settings });
      } catch {
        fail(true);
      }
    }, 120);
    return () => {
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [start, days, planet, data, mode, bindu, marker]);
  const filtered = rows?.filter((r) =>
    mode === 'Padas'
      ? (!star || star === r.star) && (quarter === 'Any' || +quarter === r.pada)
      : kind === 'All' || kind === r.kind,
  );
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  function moment(at: number, label: string, prefix = '') {
    const { date, time } = localClock(at, zone);
    return (
      <button type="button" disabled={date > '2100-12-31'} onClick={() => inspect(at, prefix + label)}>
        <span>{label}</span>
        <small>
          {format.format(at)} · {utcLabel(date, time, Math.floor(at / 1000) * 1000)}
        </small>
      </button>
    );
  }
  return (
    <>
      {mode === 'Padas' ? (
        <>
          <div className="fields">
            <label>
              Entering Nakshatra
              <select
                value={star}
                onChange={(e) => {
                  select(e.target.value);
                  more(50);
                }}
              >
                <option value="">All Nakshatras</option>
                {stars.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <ButtonRow
              label="Entering Pada"
              caption
              items={['Any', '1', '2', '3', '4']}
              value={quarter}
              set={(q) => {
                pick(q);
                more(50);
              }}
            />
          </div>
          <p>Each Nakshatra has four Padas of 3°20′. The arrow points to the new Pada.</p>
        </>
      ) : mode === 'Yogatara' ? (
        <>
          <label>
            Yogatara reference
            <select
              value={marker}
              onChange={(e) => {
                setMarker(+e.target.value);
                more(50);
              }}
            >
              {markers.map(([name, hip], i) => (
                <option key={hip} value={i}>
                  {stars[i]} · {name} · HIP {hip}
                </option>
              ))}
            </select>
          </label>
          <p>
            At search start · {position(referenceLongitude(start, marker, data.settings))} ·{' '}
            {data.settings.zodiac}
          </p>
          <p>
            Find when a planet reaches the reference star’s longitude. This can occur far from the Nakshatra
            boundary. The objects can still differ in latitude.
          </p>
          <details>
            <summary>Star positions and accuracy</summary>
            <p>
              Planets uses one identification per Nakshatra. Traditions vary. Positions use Hipparcos
              coordinates at J1991.25, proper motion and the true ecliptic of date. Contacts use zero orb and
              a search tolerance of 0.1 seconds. Model uncertainty is larger.
            </p>
          </details>
        </>
      ) : mode === 'Sky Yogas' ? (
        <>
          <ButtonRow
            label="Moving Yoga"
            items={['All', 'Parivartana', 'Gaja Kesari', 'Budha Aditya', 'Chandra Mangala']}
            value={kind}
            set={(k) => {
              choose(k);
              more(50);
            }}
          />
          <p>
            These combinations use only the moving sky from Sun through Saturn. For birth chart contacts,
            choose Overview → Natal contact.
          </p>
          {planet === 'Rahu' || planet === 'Ketu' ? (
            <p>Choose a classical planet or All planets for these rules.</p>
          ) : null}
          <details open>
            <summary>Sign rules</summary>
            {(kind === 'All' || kind === 'Parivartana') && (
              <p>
                <strong>Parivartana</strong> · Each planet occupies a sign ruled by the other. Signs follow
                the order of the planets shown.
              </p>
            )}
            {(kind === 'All' || kind === 'Gaja Kesari') && (
              <p>
                <strong>Gaja Kesari</strong> · Jupiter is in the first, fourth, seventh or tenth sign counted
                from the Moon.
              </p>
            )}
            {(kind === 'All' || kind === 'Budha Aditya') && (
              <p>
                <strong>Budha Aditya</strong> · The Sun and Mercury share a sign.
              </p>
            )}
            {(kind === 'All' || kind === 'Chandra Mangala') && (
              <p>
                <strong>Chandra Mangala</strong> · The Moon and Mars share a sign.
              </p>
            )}
          </details>
        </>
      ) : mode === 'Conditions' ? (
        <>
          <ButtonRow
            label="Planetary condition"
            items={['All', 'Exaltation', 'Debilitation', 'Combustion', 'Vargottama']}
            value={kind}
            set={(k) => {
              choose(k);
              more(50);
            }}
          />
          <p>
            Sign visits and exact degree crossings appear separately. Vargottama means the same sign in D1 and
            D9. Rahu and Ketu show Vargottama only.
          </p>
          <details>
            <summary>Combustion limits</summary>
            <p>
              Separation in longitude from the Sun must be below 12° for the Moon, 17° for Mars, 14° for
              Mercury, 11° for Jupiter, 10° for Venus and 15° for Saturn. Retrograde Mercury uses 12° and
              retrograde Venus uses 8°.
            </p>
          </details>
        </>
      ) : (
        <>
          <ButtonRow
            label="Sensitive point"
            items={['All', ...sensitiveTypes]}
            value={kind}
            set={(k) => {
              choose(k);
              more(50);
            }}
          />
          <p>
            Natal Bhrigu Bindu · {position(bindu)}. Tap an entry or exit to inspect that instant. Times stop
            at the search limits.
          </p>
          <details>
            <summary>Which degrees count?</summary>
            <p>
              Gandanta covers 48′ on either side of a water–fire junction. Pushkara Navamsha uses ninths 7 and
              9 in fire, 3 and 5 in earth, 6 and 8 in air, 1 and 3 in water.
            </p>
            <p>
              Pushkara Bhaga uses the full 21st, 14th, 24th and 7th degrees respectively. Lunar Bhaga uses the
              separate Jataka Parijata Moon table. Choose Moon or All planets to see it.
            </p>
            <p>
              Bhrigu Bindu is halfway along the forward arc from natal Rahu to the Moon. Contacts use the
              exact longitude.
            </p>
          </details>
        </>
      )}
      {failed ? (
        <p role="alert">Could not calculate crossings. Please retry.</p>
      ) : !filtered ? (
        <p role="status">Finding crossings…</p>
      ) : (
        <>
          <p role="status">
            {filtered.length === 0
              ? 'No results. Try another planet or a longer search.'
              : filtered.length + ' results'}{' '}
            · Estimated times. Brief reversals between samples can be missed.
          </p>
          <section className="event-list" aria-label="Transit crossings">
            {filtered.slice(0, limit).map((row) => (
              <div key={[row.at, row.body, row.label].join('/')}>
                {row.until !== undefined ? (
                  <>
                    <strong>
                      {row.body} · {row.label}
                    </strong>
                    {moment(
                      row.at,
                      row.active ? 'Active at start' : mode === 'Sky Yogas' ? 'Forms' : 'Enters',
                      row.body + ' · ' + row.label + ' · ',
                    )}
                    {moment(
                      row.until,
                      row.continues ? 'Still active at end' : mode === 'Sky Yogas' ? 'Ends' : 'Leaves',
                      row.body + ' · ' + row.label + ' · ',
                    )}
                  </>
                ) : (
                  moment(row.at, row.body + ' · ' + row.label)
                )}
              </div>
            ))}
            {filtered.length > limit && (
              <button type="button" onClick={() => more(limit + 50)}>
                Show more crossings
              </button>
            )}
          </section>
        </>
      )}
    </>
  );
}
