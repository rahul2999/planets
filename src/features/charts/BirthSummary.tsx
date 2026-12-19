import { signs } from '../../astrology/chart';
import { limbs } from '../../astrology/calendar';
import { mansion, planets, type Sky } from '../../astrology/sky';
import { children, current, dasha } from '../../astrology/timing';

export function BirthSummary({ data }: { data: Sky }) {
  const [sun, moon] = data.longitudes;
  const today = Date.now();
  const major = current(today, dasha(data.at, moon));
  const minor = major && current(today, children(major));
  const star = mansion(moon);
  const items = [
    ['Lagna', signs[Math.floor(data.asc / 30)]],
    ['Moon sign', signs[Math.floor(moon / 30)]],
    ['Nakshatra', star.name + ' · ' + star.pada],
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
    <section className="summary overview" aria-label="Birth summary">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          {value}
        </div>
      ))}
    </section>
  );
}
