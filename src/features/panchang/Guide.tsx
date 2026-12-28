import { useMemo, useState } from 'react';
import { instantGuide, upcomingDays } from '../../astrology/panchangGuide';
import { planets, type Settings } from '../../astrology/sky';
import type { Place } from '../../locations/places';
import { ScrollRegion } from '../../components/ScrollRegion';
import { ButtonRow } from '../../components/ButtonRow';
export function Guide({
  at,
  date,
  site,
  settings,
  pick,
}: {
  at: number;
  date: string;
  site: Place;
  settings: Settings;
  pick: (v: string) => void;
}) {
  const [planet, choose] = useState('Moon');
  const { dina, date: day, selected: s } = instantGuide(at, site, settings);
  const { days, missing } = useMemo(() => upcomingDays(date, site, settings), [date, site, settings]);
  const matches = days.filter((r) => r.weekday === planet || r.star.lord === planet);
  return (
    <>
      <p>
        <strong>
          {s.tithi} · {s.deity}
        </strong>{' '}
        · Day {s.number} of the {s.separation < 180 ? 'waxing' : 'waning'} fortnight. Each Tithi spans 12° of
        Moon–Sun separation. The current angle is {s.separation.toFixed(2)}°. Deities follow Muhurta
        Chintamani 1.3.
      </p>
      <p>
        Dina Nakshatra · {dina ? dina.name + ' at sunrise on ' + day : 'Sunrise unavailable'}. At the selected
        time the Moon is in {s.star.name}, ruled by {s.star.lord}.
      </p>
      <p>
        <strong>{!dina ? 'No sunrise weekday' : (s.yoga ?? 'No Pushkar combination')}</strong> · {s.weekday}{' '}
        weekday lord · Tithi {s.number} · {s.star.name}.
      </p>
      <details>
        <summary>Dwipushkar and Tripushkar rules</summary>
        <p>
          Both require Sunday, Tuesday or Saturday and Tithi 2, 7 or 12 in either fortnight. Dwipushkar
          requires Mrigashira, Chitra or Dhanishtha. Tripushkar requires Krittika, Punarvasu, Uttara Phalguni,
          Vishakha, Uttara Ashadha or Purva Bhadrapada.
        </p>
      </details>
      <ButtonRow caption label="Find dates by planet" items={planets} value={planet} set={choose} />
      <p>
        Weekday or Nakshatra lord at sunrise · up to 31 days from {date}. Open a date at local noon. The Moon
        may have moved by then.
      </p>
      {missing > 0 && <p>{missing} dates without a local sunrise skipped.</p>}
      <ScrollRegion label="Planet dates" className="event-list">
        {matches.map((r) => (
          <button type="button" key={r.date} onClick={() => pick(r.date)}>
            <strong>{r.date}</strong>
            <small>
              {[
                r.weekday === planet ? 'Weekday lord' : '',
                r.star.lord === planet ? r.star.name + ' lord' : '',
                r.tithi,
                r.yoga,
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
          </button>
        ))}
        {!matches.length && <p>No matches within the supported dates.</p>}
      </ScrollRegion>
    </>
  );
}
