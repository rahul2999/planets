import { calendar } from '../../astrology/calendar';
import { birthStar } from '../../astrology/matching';
import { lords, norm } from '../../astrology/sky';
import { useMemo } from 'react';
import { signs } from '../../astrology/chart';
import { limbs } from '../../astrology/calendar';
import { mansion, planets, type Sky } from '../../astrology/sky';
import { children, current, dasha } from '../../astrology/timing';

export function BirthSummary({ data }: { data: Sky }) {
  const [sun, moon] = data.longitudes;
  const today = Date.now();
  const major = current(today, dasha(data.at, moon, data.settings.year));
  const minor = major && current(today, children(major));
  const star = mansion(moon);
  const items = [
    ['Lagna', signs[Math.floor(data.asc / 30)]],
    ['Moon sign', signs[Math.floor(moon / 30)]],
    ['Moon Nakshatra', star.name + ' · Pada ' + star.pada],
    ['Sun sign', signs[Math.floor(sun / 30)]],
    ['Birth Tithi', limbs(sun, moon).Tithi],
    [
      'Dasha now',
      minor && major && today >= data.at
        ? planets[major.lord] + ' / ' + planets[minor.lord]
        : 'Outside cycle',
    ],
  ];
  return (
    <>
      <section className="summary overview" aria-label="Birth summary">
        {items.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            {value}
          </div>
        ))}
      </section>
    </>
  );
}

export function BirthPanchang({ data }: { data: Sky }) {
  const [sun, moon] = data.longitudes;
  const star = mansion(moon);
  const details = birthStar(moon);
  const almanac = useMemo(() => calendar(data.at, data.site, data.settings), [data]);
  const time = (ms?: number) =>
    ms === undefined
      ? 'No crossing'
      : new Date(ms).toLocaleTimeString('en-GB', {
          timeZone: data.site.zone,
          hour: '2-digit',
          minute: '2-digit',
        });
  return (
    <details className="panel report">
      <summary>
        Birth Panchang · {almanac.month} · {norm(moon - sun) < 180 ? 'Shukla' : 'Krishna'} Paksha
      </summary>
      <dl>
        {Object.entries({
          ...limbs(sun, moon),
          Vara: almanac.vara,
          Sunrise: time(almanac.times.Sunrise),
          Sunset: time(almanac.times.Sunset),
          'Lagna lord': planets[lords[Math.floor(data.asc / 30)]],
          'Moon lord': planets[details.lord],
          'Sun lord': planets[lords[Math.floor(sun / 30)]],
          'Star lord': star.lord,
          Gana: details.gana,
          Nadi: details.nadi,
          Yoni: details.yoni,
          Varna: details.varna,
          Vashya: details.vashya,
          'Naming sound': details.syllable,
        }).map(([key, v]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
