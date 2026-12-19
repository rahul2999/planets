import { useSession, type StorageAccess } from '../../app/session';
import { useState } from 'react';
import { chartHouses, defaultAnchor, houseSystems } from '../../astrology/houses';
import { options } from '../../astrology/divisions';
import { signs } from '../../astrology/chart';
import { signOf } from '../../astrology/analysis';
import { dasha } from '../../astrology/timing';
import { divide } from '../../astrology/varga';
import {
  cleanSettings,
  defaults,
  mansion,
  planets,
  sky,
  validSettings,
  type Settings,
  type Sky,
} from '../../astrology/sky';

const key = 'planets.profiles.1';
interface Profile {
  name: string;
  settings: Settings;
}
function restore(storage: StorageAccess): Profile[] {
  try {
    const list = JSON.parse(storage.getItem(key) ?? '[]');
    if (Array.isArray(list))
      return list.filter((p) => typeof p?.name === 'string' && validSettings(p.settings));
  } catch {
    /* Profiles are optional. */
  }
  return [];
}
function changes(s: Sky, b: Sky) {
  const details = (v: Sky, i: number) => {
    const angle = i < 0 ? v.asc : v.longitudes[i];
    const h = chartHouses(v).find((h) => h.occupants.includes(i))?.number;
    return [
      signs[signOf(angle)],
      i < 0 ? 'Lagna' : h ? 'H' + h : 'Unavailable',
      mansion(angle).name + ' ' + mansion(angle).pada,
    ];
  };
  const rows = ['Lagna', ...planets].flatMap((name, j) => {
    const a = details(s, j - 1).join(' · '),
      z = details(b, j - 1).join(' · ');
    const changed = options
      .filter((id) => id.startsWith('D') && id !== 'D1')
      .flatMap((id) => {
        const sign = (v: Sky) => signs[signOf(divide(j === 0 ? v.asc : v.longitudes[j - 1], id))];
        return sign(s) === sign(b) ? [] : [id + ' ' + sign(s) + ' → ' + sign(b)];
      });
    return a === z && !changed.length
      ? []
      : [[name, [a !== z ? a + ' → ' + z : '', ...changed].filter(Boolean).join(', ')]];
  });
  const period = (v: Sky) => {
    const x = dasha(v.at, v.longitudes[1], v.settings.year)[0];
    return (
      planets[x.lord] + ' until ' + new Date(x.end).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    );
  };
  if (period(s) !== period(b)) rows.unshift(['Birth Dasha', period(s) + ' → ' + period(b)]);
  return rows;
}
export function Profiles({ data, set }: { data: Sky; set: (v: Settings) => void }) {
  const { storage } = useSession();
  const [profiles, store] = useState(() => restore(storage));
  const [name, rename] = useState('');
  const [index, pick] = useState(0);
  const [status, message] = useState('');
  const list = [{ name: 'Planets default', settings: defaults }, ...profiles];
  const s = cleanSettings(data.settings);
  const other = list[index] ?? list[0];
  const rows = changes(data, sky(data.at, data.site, other.settings));
  function save(next: Profile[], chosen: number) {
    try {
      storage.setItem(key, JSON.stringify(next));
      store(next);
      pick(chosen);
      rename('');
      message('Profiles updated in this browser.');
    } catch {
      message('This browser could not store profiles.');
    }
  }
  return (
    <>
      <div className="fields">
        {s.zodiac === 'Custom' && (
          <label>
            J2000 offset in degrees
            <input
              type="number"
              min="-180"
              max="180"
              step="any"
              key={s.custom}
              defaultValue={s.custom ?? 0}
              onBlur={(e) => {
                const n = e.currentTarget.valueAsNumber;
                if (Number.isFinite(n) && Math.abs(n) <= 180) set({ ...s, custom: n });
                else e.target.value = String(s.custom ?? 0);
              }}
            />
          </label>
        )}
        <label>
          Viewpoint
          <select
            value={s.topocentric ? 'Topocentric' : 'Geocentric'}
            onChange={(e) => set({ ...s, topocentric: e.target.value === 'Topocentric' })}
          >
            <option>Geocentric</option>
            <option>Topocentric</option>
          </select>
        </label>
        <label>
          Planet positions
          <select
            value={s.geometric ? 'Geometric' : 'Apparent'}
            onChange={(e) => set({ ...s, geometric: e.target.value === 'Geometric' })}
          >
            <option>Apparent</option>
            <option>Geometric</option>
          </select>
        </label>
        <label>
          Solar horizon
          <select
            value={s.rise ?? 'Apparent tip'}
            onChange={(e) => set({ ...s, rise: e.target.value as Settings['rise'] })}
          >
            <option>Apparent tip</option>
            <option>True tip</option>
            <option>True center</option>
          </select>
        </label>
        <label>
          House system
          <select
            value={s.houses ?? 'Whole sign'}
            onChange={(e) => set({ ...s, houses: e.target.value as Settings['houses'], anchor: undefined })}
          >
            {houseSystems.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        <label>
          House reference
          <select
            value={s.reference ?? 'Lagna'}
            onChange={(e) => set({ ...s, reference: e.target.value as Settings['reference'] })}
          >
            <option>Lagna</option>
            <option>Moon</option>
            <option>Sun</option>
          </select>
        </label>
        {s.houses && s.houses !== 'Whole sign' && (
          <label>
            House anchor
            <select
              value={s.anchor ?? defaultAnchor(s.houses)}
              onChange={(e) => set({ ...s, anchor: e.target.value as Settings['anchor'] })}
            >
              <option>Start</option>
              <option>Middle</option>
            </select>
          </label>
        )}
        <label>
          Dasha year in days
          <select value={s.year ?? 365.25} onChange={(e) => set({ ...s, year: +e.target.value })}>
            {[...new Set([365.25, 360, 365.2422, 365.2425, 365.25636, s.year ?? 365.25])].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Custom days per year
          <input
            type="number"
            key={s.year}
            defaultValue={s.year ?? 365.25}
            min="1"
            max="1000"
            step="any"
            onBlur={(e) => {
              const year = e.currentTarget.valueAsNumber;
              if (year >= 1 && year <= 1000) set({ ...s, year });
              else e.target.value = String(s.year ?? 365.25);
            }}
          />
        </label>
        <label>
          Month convention
          <select
            value={s.month ?? 'Amanta'}
            onChange={(e) => set({ ...s, month: e.target.value as Settings['month'] })}
          >
            <option>Amanta</option>
            <option>Purnimanta</option>
          </select>
        </label>
      </div>
      <p>
        Positions uses the selected Bhava system. Sign charts, lordship rules and Vargas always use signs.
        Sidereal longitude is tropical longitude minus the offset, wrapped at 360°.
      </p>
      <details>
        <summary>Save and compare profiles</summary>
        <label>
          Profile name
          <input maxLength={48} value={name} onChange={(e) => rename(e.target.value)} />
        </label>
        <button
          type="button"
          className="text-btn"
          disabled={!name.trim() || list.some((p) => p.name === name.trim())}
          onClick={() => save([...profiles, { name: name.trim(), settings: cleanSettings(s) }], list.length)}
        >
          Save profile
        </button>
        <label>
          Compare current settings with
          <select value={index} onChange={(e) => pick(+e.target.value)}>
            {list.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <p>
          {other.settings.zodiac} · {other.settings.trueNode ? 'True' : 'Mean'} nodes ·{' '}
          {other.settings.houses ?? 'Whole sign'} · {other.settings.month ?? 'Amanta'} ·{' '}
          {other.settings.year ?? 365.25} days
        </p>
        {rows.length ? (
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>Same signs, houses, star quarters and first period boundary.</p>
        )}
        <div className="row">
          <button type="button" className="text-btn" onClick={() => set(cleanSettings(other.settings))}>
            Apply profile
          </button>
          {index > 0 && (
            <button
              type="button"
              className="text-btn"
              onClick={() =>
                save(
                  profiles.filter((_, i) => i !== index - 1),
                  0,
                )
              }
            >
              Delete profile
            </button>
          )}
        </div>
        <p role="status">{status}</p>
      </details>
    </>
  );
}
