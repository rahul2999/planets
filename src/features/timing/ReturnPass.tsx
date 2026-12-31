import { ArrowRight, ChevronRight } from 'lucide-react';
import { signs } from '../../astrology/chart';
import { signOf } from '../../astrology/placements';
import { ageAt, returnTarget, type DatedReturn, type periodAt } from '../../astrology/returns';
import { planets, position, type Sky } from '../../astrology/sky';
import { localClock } from '../../locations/step';

export function describeReturn(hit: DatedReturn) {
  const name = hit.kind.startsWith('Nodal') ? hit.kind : hit.kind + ' return';
  return name + ' ' + hit.cycle;
}
export function signNames(birth: Sky, hit: DatedReturn) {
  const sign = signOf(birth.longitudes[returnTarget(hit)]);
  const first = planets[hit.body] + ' in ' + signs[sign];
  return hit.body === 7 ? first + ' · Ketu in ' + signs[(sign + 6) % 12] : first;
}
export function targetText(birth: Sky, hit: DatedReturn) {
  const target = returnTarget(hit);
  return (
    (target === 8 ? 'Rahu reaches natal Ketu' : planets[target] + ' returns to its birth position') +
    ' at ' +
    position(birth.longitudes[target]) +
    '.'
  );
}

export function ReturnPass({
  hit,
  birth,
  zone,
  running,
  at,
  until,
  date,
}: {
  hit?: DatedReturn;
  birth: Sky;
  zone: string;
  running: ReturnType<typeof periodAt>;
  at: number;
  until: number;
  date: (at: number) => string;
}) {
  const reversal = hit?.kind === 'Nodal reversal';
  const start = hit ? hit.entered : at;
  const finish = hit ? at : until;
  return (
    <>
      <span className="pass-title">
        <strong>
          {hit ? describeReturn(hit) : (running ? planets[running.major.lord] + ' ' : '') + 'Mahadasha'}
        </strong>
        <small>Age {ageAt(birth.at, at, birth.site.zone)}</small>
        <ChevronRight size={16} aria-hidden="true" />
      </span>
      {hit && <span className="pass-signs">{signNames(birth, hit)}</span>}
      <span className="pass-dates">
        <span>
          <small>{hit ? 'Sign entry' : at === birth.at ? 'At birth' : 'Starts'}</small>
          <strong>{start === undefined ? 'Unavailable' : date(start)}</strong>
          {start !== undefined && <small>{localClock(start, zone).time}</small>}
        </span>
        <ArrowRight size={16} aria-hidden="true" />
        <span>
          <small>{hit ? (reversal ? 'Exact reversal' : 'Exact return') : 'Until'}</small>
          <strong>{date(finish)}</strong>
          <small>{localClock(finish, zone).time}</small>
        </span>
      </span>
      {hit && (
        <span className="pass-notes">
          {hit.passes > 1 && (
            <small>
              Pass {hit.pass}/{hit.passes} · {hit.retrograde ? 'retrograde' : 'direct'}
            </small>
          )}
          {running && (
            <small>
              Dasha · {planets[running.major.lord]} / {planets[running.minor.lord]}
            </small>
          )}
        </span>
      )}
    </>
  );
}
