import { useMemo, useState } from 'react';
import { ScrollRegion } from '../../components/ScrollRegion';
import { ButtonRow } from '../../components/ButtonRow';
import { gowri, panchaka, favorable } from '../../astrology/regional';
import type { Settings } from '../../astrology/sky';
import type { Window } from '../../astrology/calendar';
import type { Place } from '../../locations/places';

export function Regional({ hours, site, settings }: { hours: Window[]; site: Place; settings: Settings }) {
  const [view, set] = useState('Gowri');
  const rows = useMemo(
    () =>
      view === 'Gowri'
        ? gowri(hours).map(([name, from, to], i) => ({
            name,
            from,
            to,
            reason:
              (i < 8 ? 'Day ' : 'Night ') +
              ((i % 8) + 1) +
              ' · ' +
              (favorable(name) ? 'Favourable' : 'Avoid'),
          }))
        : panchaka(hours, site, settings),
    [hours, site, settings, view],
  );
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.zone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  });
  if (!rows.length) return <p>Regional periods need both sunrises and the intervening sunset.</p>;
  return (
    <>
      <ButtonRow label="Regional schedule" items={['Gowri', 'Panchaka Rahita']} value={view} set={set} />
      <p>
        {view === 'Gowri'
          ? 'Tamil Gowri uses eight equal parts of daylight and eight of night. The weekday sets their order. Avoid marks Rogam, Soram and Visham.'
          : 'Add Tithi (1–30), weekday (Sunday 1), Nakshatra (1–27) and rising sign (Aries 1). Divide by nine. Remainders 0, 3, 5 and 7 are Rahita. Other names indicate traditional cautions.'}
      </p>
      <ScrollRegion className="window-list day-plan" label="Regional periods">
        {rows.map((r) => (
          <div key={r.from}>
            <strong>{r.name}</strong> · {r.reason}
            <small>{fmt.formatRange(r.from, r.to)}</small>
          </div>
        ))}
      </ScrollRegion>
    </>
  );
}
