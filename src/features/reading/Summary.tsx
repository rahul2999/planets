import { useChartDisplay } from '../charts/names';
import { ChevronRight } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { bindus, combinations, conditions, dignity, house, relative, signOf } from '../../astrology/analysis';
import { calendar, limbs } from '../../astrology/calendar';
import { signs } from '../../astrology/chart';
import { arudhas, karakas } from '../../astrology/indicators';
import { useViewOption } from '../../app/chartReload';
import { yogaSky } from '../../astrology/yogas/division';
import { groupOf } from '../../astrology/rules';
import { displayPositions, lords, mansion, planets, sky, type Sky } from '../../astrology/sky';
import { children, current, dasha } from '../../astrology/timing';
import { shadbala } from '../../astrology/strength';
import { chartFor } from '../../astrology/varga';
import { Guided } from './Guided';
import { BirthSummary } from '../charts/BirthSummary';
import type { Destination, Navigate } from './destinations';

const list = (names: string[]) => names.join(', ') || 'None';
function Link({
  title,
  to,
  go,
  children,
}: {
  title: string;
  to: Destination;
  go: Navigate;
  children: ReactNode;
}) {
  return (
    <button type="button" className="reading-link" onClick={() => go(to)}>
      <span>
        <strong>{title}</strong>
        {children}
      </span>
      <ChevronRight />
    </button>
  );
}
export function Summary({ data: s, go }: { data: Sky; go: Navigate }) {
  const [eight, setEight] = useViewOption('eightKarakas', false);
  const [sun, moon] = s.longitudes;
  const natal = relative(s),
    asc = signOf(s.asc),
    lord = lords[asc];
  const now = Date.now(),
    live = sky(now, s.site, s.settings);
  const periods = dasha(s.at, moon, s.settings.year);
  const major = now >= s.at ? current(now, periods) : undefined;
  const minor = major && current(now, children(major));
  const format = (t: number) =>
    new Date(t).toLocaleDateString('en-GB', {
      timeZone: s.site.zone,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  const r = conditions(s),
    star = mansion(moon),
    l = limbs(sun, moon);
  const cal = useMemo(() => calendar(s.at, s.site, s.settings), [s]);
  const scores = useMemo(() => shadbala(s)?.sort((a, b) => b.total / b.minimum - a.total / a.minimum), [s]);
  const bav = bindus(s).sort((a, b) => b.total - a.total);
  const points = chartFor(displayPositions(s, useChartDisplay().outer), 'D1');
  const inSign = (sign: number) => points.bodies.filter((b) => b.index === sign).map((b) => b.name);
  const same = signs.flatMap((name, j) => {
    const bodies = inSign(j);
    return bodies.length > 1 ? [bodies.join(' + ') + ' in ' + name] : [];
  });
  const ruled = planets.slice(0, 7).flatMap((n, i) => {
    const state = dignity(i, natal[i]);
    return state ? [n + ' · ' + state.toLowerCase()] : [];
  });
  const [division] = useViewOption('yogaDivision', 'D1');
  const hits = combinations(yogaSky(s, division), s)
    .filter((x) => x[1])
    .map((x) => x[0]);
  const dosha = hits.filter((n) => groupOf(n) === 'Dosha checks');
  const yoga = hits.filter((n) => !dosha.includes(n));
  const d9 = chartFor(s, 'D9');
  const active = [4, 6, 7, 8].map((i) => planets[i] + ' in ' + signs[signOf(live.longitudes[i])]);
  return (
    <section className="reading-summary" aria-label="Chart summary">
      <div className="row">
        <h2>Birth chart summary</h2>
        <button className="text-btn" type="button" onClick={() => go({ tab: 'Reports' })}>
          Print report <ChevronRight />
        </button>
      </div>
      <BirthSummary data={s} />
      <Guided s={s} eight={eight} setEight={setEight} />
      <div className="summary-grid">
        <section>
          <h3>Chart highlights</h3>
          <Link go={go} title="Lagna and its ruler" to={{ tab: 'Positions' }}>
            {signs[asc]} rises. {planets[lord]} is in {signs[natal[lord]]}, house {house(natal[lord], asc)}.
            <small>
              {star.name} is ruled by {star.lord}.
            </small>
          </Link>
          <Link go={go} title="Navamsha · D9" to={{ tab: 'Positions', anchor: 'all-vargas' }}>
            {signs[d9.ascendant]} Lagna · Moon in {d9.bodies[1].sign}
            <small>Same sign in D1 and D9 · {list(r.filter((x) => x.vargottama).map((x) => x.name))}</small>
          </Link>
          <Link
            go={go}
            title="Planetary aspects and conjunctions"
            to={{ tab: 'Analysis', anchor: 'aspects' }}
          >
            {same.join(' · ') || 'Each planet occupies a different sign.'}
            <small>Aspecting Lagna · {list(r.filter((x) => x.aspects.includes(1)).map((x) => x.name))}</small>
          </Link>
          <Link go={go} title="Planetary conditions" to={{ tab: 'Positions' }}>
            {ruled.join(' · ') || 'No exalted, debilitated or own-sign planets.'}
            <small>
              Retrograde among the seven · {list(planets.slice(0, 7).filter((_, i) => s.speed[i] < 0))}
            </small>
          </Link>
        </section>
        <section>
          <h3>Timing and calendar</h3>
          <Link go={go} title="Vimshottari Dasha" to={{ tab: 'Timing', anchor: 'vimshottari' }}>
            {major && minor ? (
              <>
                {planets[major.lord]} period until {format(major.end)}
                <small>
                  {planets[minor.lord]} subperiod until {format(minor.end)}
                </small>
              </>
            ) : (
              <>
                Starts with {planets[periods[0].lord]} at birth
                <small>Today is outside the displayed birth cycle.</small>
              </>
            )}
          </Link>
          <Link go={go} title="Birth Panchang" to={{ tab: 'Panchang' }}>
            {cal.vara} · {cal.month} · {l.Tithi}
            <small>
              Yoga · {l.Yoga} · Karana · {l.Karana}
            </small>
          </Link>
          <Link go={go} title={'Transits · ' + format(now)} to={{ tab: 'Timing', anchor: 'periods' }}>
            {active.slice(0, 2).join(' · ')}
            <small>{active.slice(2).join(' · ')}</small>
          </Link>
          <Link go={go} title="Returns & major periods" to={{ tab: 'Timing', anchor: 'returns' }}>
            Saturn, Jupiter and Rahu–Ketu crossings by year and age.
          </Link>
          <Link go={go} title="Gochar calendar" to={{ tab: 'Explore', tool: 'Gochar' }}>
            Compare today’s placements with your Moon and Lagna.
          </Link>
        </section>
        <section>
          <h3>Patterns and strengths</h3>
          <Link go={go} title="Yogas and Doshas" to={{ tab: 'Analysis', anchor: 'yoga-title' }}>
            {division} Yogas ({yoga.length}) · {list(yoga.slice(0, 4))}
            {yoga.length > 4 && ' +' + (yoga.length - 4)}
            <small>
              Doshas ({dosha.length}) · {list(dosha)}
            </small>
          </Link>
          <Link go={go} title="Shadbala" to={{ tab: 'Analysis', anchor: 'power' }}>
            {scores ? (
              <>
                {scores.filter((x) => x.total >= x.minimum).length} of 7 planets reach their reference
                strength.
                <small>
                  Highest relative score · {planets[scores[0].i]} ·{' '}
                  {(scores[0].total / scores[0].minimum).toFixed(2)}×
                </small>
              </>
            ) : (
              'Unavailable for this solar day.'
            )}
          </Link>
          <Link go={go} title="Ashtakavarga" to={{ tab: 'Analysis', anchor: 'bindus' }}>
            Highest totals ·{' '}
            {bav
              .slice(0, 3)
              .map((x) => x.sign + ' ' + x.total)
              .join(' · ')}
          </Link>
          <Link go={go} title="Karakas and Arudhas" to={{ tab: 'Analysis', anchor: 'karakas' }}>
            Atmakaraka · {karakas(s, eight)[0].planet} · Arudha Lagna · {signs[arudhas(s)[0].index]}
          </Link>
        </section>
        <section>
          <h3>All twelve houses</h3>
          <button
            type="button"
            className="house-list"
            onClick={() => go({ tab: 'Positions', anchor: 'houses' })}
          >
            <span>
              <strong>Sign</strong>
              <strong>Planets</strong>
              <strong>Aspected by</strong>
            </span>
            {signs.map((_, j) => {
              const sign = (asc + j) % 12;
              const occupants = inSign(sign);
              const aspects = r.filter((v) => v.aspects.includes(j + 1)).map((x) => x.name);
              return (
                <span key={sign}>
                  <b>
                    {j + 1} · {signs[sign].slice(0, 3)}
                  </b>
                  <span>{occupants.join(', ') || '—'}</span>
                  <span>{aspects.join(', ') || '—'}</span>
                </span>
              );
            })}
          </button>
        </section>
      </div>
      <p className="caption">
        Original D1 whole-sign houses · Traditional interpretations for study. Select any section for details.
      </p>
    </section>
  );
}
