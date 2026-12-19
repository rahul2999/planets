import { ScrollRegion } from '../../components/ScrollRegion';
import { useMemo, useState } from 'react';
import { planets, type Settings } from '../../astrology/sky';
import { weekWindows } from '../../astrology/windows';
import type { Place } from '../../locations/places';

export function WindowFinder({
  date,
  site,
  settings,
  natalMoon,
}: {
  date: string;
  site: Place;
  settings: Settings;
  natalMoon?: number;
}) {
  const [planet, setPlanet] = useState('');
  const [slot, setSlot] = useState('Amrit');
  const [avoid, setAvoid] = useState(true);
  const windows = useMemo(
    () => weekWindows(date, site, settings, natalMoon),
    [date, site, settings, natalMoon],
  );
  const matches = windows.filter(
    (w) => (!planet || w.planet === planet) && (!slot || slot === w.slot) && !(avoid && w.avoid),
  );
  const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: site.zone,
  });
  return (
    <section className="finder">
      <h3>Muhurta finder · 7 days</h3>
      <p>
        Find hours that match your choices, starting at sunrise on the selected date. The lunar details apply
        at the midpoint of each window.
      </p>
      <div className="fields">
        <label>
          Hora lord
          <select value={planet} onChange={(e) => setPlanet(e.target.value)}>
            <option value="">Any planet</option>
            {planets.slice(0, 7).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Choghadiya
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            <option value="">Any period</option>
            {['Amrit', 'Char', 'Kaal', 'Labh', 'Rog', 'Shubh', 'Udveg'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="check">
        <input type="checkbox" checked={avoid} onChange={(e) => setAvoid(e.target.checked)} />
        Exclude Rahu Kalam, Yamaganda and Gulika
      </label>
      <p role="status">
        {matches.length} matching windows · {site.zone}
      </p>
      <ScrollRegion label="Matching windows" className="window-list">
        {matches.map((w) => (
          <div key={w.from}>
            <strong>{format.formatRange(w.from, w.to)}</strong> · {w.planet} · {w.slot}
            <small>
              {w.Tithi} · {w.Nakshatra}
              {w.tara && ' · ' + w.tara}
            </small>
          </div>
        ))}
      </ScrollRegion>
    </section>
  );
}
