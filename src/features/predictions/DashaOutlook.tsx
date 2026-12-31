import { useMemo, useState, useRef } from 'react';
import { PeriodBar } from '../timing/PeriodTable';
import { duration, scale } from '../timing/periodScale';
import { useViewOption } from '../../app/chartReload';
import { dateISO } from '../../astrology/calendar';
import { planets, type Sky } from '../../astrology/sky';
import { bindus } from '../../astrology/analysis';
import { bavMidpoint, savBenchmark, lordTransit, type Strength } from '../reading/scoreReadings';
import { shadbala } from '../../astrology/strength';
import { ButtonRow } from '../../components/ButtonRow';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { houseThemes } from '../reading/houseThemes';
import {
  lordReadings,
  outlookPeriods,
  pairReading,
  periodStrength,
  type Placement,
  type LordReading,
} from './outlook';
import { periodExample, situations } from './readings';

function LordCard({
  lord,
  title,
  range,
  strength,
  transit,
  date,
}: {
  lord: LordReading;
  title: string;
  range: string;
  strength?: Strength;
  transit?: ReturnType<typeof lordTransit>;
  date: string;
}) {
  return (
    <article className="panel prediction-card">
      <div className="prediction-label">
        {title} · {lord.tone}
      </div>
      <h3>
        {lord.name} · H{lord.home}
      </h3>
      <div className="prediction-meta">{range}</div>
      <p>
        {lord.longitude} · {lord.star.name} {lord.star.pada} · D9 {lord.d9}
      </p>
      <p>
        {lord.dispositor
          ? 'Sign ruler · ' + lord.dispositor
          : 'Rules ' +
            lord.rules.map((n) => 'H' + n + ' (' + houseThemes[n - 1].toLowerCase() + ')').join(' and ')}
      </p>
      <p>
        <strong>Opportunity</strong> · {lord.gift}
      </p>
      <p>
        <strong>Watch for</strong> · {lord.risk}
      </p>
      <div className="lord-context">
        <p>
          <strong>Birth Tara · {lord.tara.name}</strong> · {lord.tara.theme}. {lord.tara.example}
        </p>
        <p>
          {strength && (
            <strong>
              Shadbala · {strength.total.toFixed(1)} Virupas · minimum {strength.minimum} ·{' '}
              {((100 * strength.total) / strength.minimum).toFixed(1)}%{' '}
            </strong>
          )}
          {periodStrength(lord, strength)}
        </p>
        {transit ? (
          <div className="lord-transit">
            <strong>Transit · {date}</strong>
            <p>
              {lord.name} in {transit.sign} · H{transit.home} · {transit.topic}
            </p>
            <p>
              <strong>
                Ashtakavarga · {transit.bav === undefined ? 'No node BAV' : 'BAV ' + transit.bav + '/8'} · SAV{' '}
                {transit.sav}
              </strong>
            </p>
            <p>{transit.reading}</p>
          </div>
        ) : (
          <p>Transit readings cover 1900–2100.</p>
        )}
      </div>
    </article>
  );
}

export function DashaOutlook({ data, rows }: { data: Sky; rows: Placement[] }) {
  const result = useRef<HTMLElement>(null);
  const list = useMemo(() => outlookPeriods(data), [data]);
  const lords = useMemo(() => lordReadings(data, rows), [data, rows]);
  const matrix = useMemo(() => bindus(data), [data]);
  const strength = useMemo(() => shadbala(data), [data]);
  const [fixed, select] = useViewOption('outlookAt', null);
  const [invalid, warn] = useState<string>();
  const zone = data.site.zone;
  const today = Date.now();
  const current = list.findIndex((s) => s.from <= today && today < s.to);
  const selected = fixed === null ? current : list.findIndex((s) => s.from <= fixed && fixed < s.to);
  const index = Math.max(0, selected);
  const period = list[index];
  const after = list[index + 1];
  const next = after && pairReading(lords[after.major], lords[after.minor]);
  const [, area] = useViewOption('areaHouse', 10);
  const [, view] = useViewOption('predictionView', 'Standouts');
  function follow(at: number) {
    jump(at);
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'start' });
  }
  const reading = pairReading(lords[period.major], lords[period.minor]);
  const { major, minor, tone, same } = reading;
  const example = periodExample(minor.home, reading.support.length > 0, reading.friction.length > 0);
  const stamp = selected < 0 ? period.from : (fixed ?? today);
  const date = (t: number) => dateISO(localDate(new Date(t), zone));
  const fmt = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: zone,
  });
  const precise = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: zone,
  });
  const range = (from: number, to: number) => fmt.format(from) + ' – ' + fmt.format(to);
  const transitAt = (planet: number) =>
    date(stamp) > '2100-12-31' ? undefined : lordTransit(data, stamp, planet, matrix);
  const majors = list.filter((p) => p.from === p.majorStart);
  const subs = list.filter((p) => p.majorStart === period.majorStart);
  function jump(t: number | null) {
    warn(undefined);
    select(t);
  }
  function pickDate(value: string) {
    const at = resolveWall(value, '12:00', zone)[0];
    if (at === undefined || value < date(data.at) || value > date(list[list.length - 1].to - 1)) {
      warn(value);
      return;
    }
    jump(Math.max(data.at, Math.min(at, list[list.length - 1].to - 1)));
  }
  return (
    <>
      <section className="panel outlook-controls" aria-label="Vimshottari outlook">
        <div className="row">
          <h3>Vimshottari</h3>
          <button type="button" className="text-btn" onClick={() => jump(null)}>
            {current < 0 ? 'At birth' : 'Now'}
          </button>
        </div>
        <div className="outlook-date">
          <button
            type="button"
            disabled={index === 0}
            aria-label="Previous Antardasha"
            onClick={() => jump(list[index - 1].from)}
          >
            Previous
          </button>
          <input
            type="date"
            aria-label="Dasha date"
            value={invalid ?? date(stamp)}
            min={date(data.at)}
            max={date(list[list.length - 1].to - 1)}
            onChange={(e) => pickDate(e.target.value)}
          />
          <button
            type="button"
            disabled={index === list.length - 1}
            aria-label="Next Antardasha"
            onClick={() => jump(list[index + 1].from)}
          >
            Next
          </button>
        </div>
        {invalid !== undefined && (
          <p role="alert">
            Choose a valid local day between {fmt.format(data.at)} and{' '}
            {fmt.format(list[list.length - 1].to - 1)}. The last reading stays visible.
          </p>
        )}
        <div className="prediction-meta">
          {selected < 0 ? 'Showing birth · ' : fixed === null ? 'Now · ' : ''}
          {precise.format(stamp)} · {zone}
        </div>
        <ButtonRow
          caption
          label="Mahadasha"
          items={majors.map((p) => String(p.from))}
          value={String(period.majorStart)}
          set={(id) => jump(Number(id))}
          display={(id) => {
            const p = majors.find((m) => String(m.from) === id);
            return p && planets[p.major] + ' · ' + date(p.from).slice(0, 4);
          }}
        />
        <ButtonRow
          caption
          label="Antardasha"
          items={subs.map((p) => planets[p.minor])}
          value={minor.name}
          set={(name) => {
            const found = subs.find((p) => planets[p.minor] === name);
            if (found) jump(found.from);
          }}
        />
      </section>
      <section
        ref={result}
        tabIndex={-1}
        className="panel prediction-card pair-outlook"
        aria-label="Combined outlook"
      >
        <div className="row" aria-live="polite">
          <h3>
            {major.name} / {minor.name}
          </h3>
          <strong className="tone" data-tone={tone}>
            {tone}
          </strong>
        </div>
        <div className="prediction-meta">
          {range(period.from, period.to)} · {zone}
        </div>
        <p>
          {same
            ? major.name +
              ' rules both levels. Its themes repeat, with a focus on ' +
              situations[major.home - 1] +
              '.'
            : 'The ' +
              major.name +
              ' period brings attention to ' +
              situations[major.home - 1] +
              '. ' +
              minor.name +
              ' shifts the immediate focus to ' +
              situations[minor.home - 1] +
              '.'}
        </p>
        {example && (
          <p>
            <strong>One possibility</strong> · {example}
          </p>
        )}
        {reading.support.length > 0 && (
          <p>
            <strong>Support</strong> · {reading.support.join(' ')}
          </p>
        )}
        {reading.friction.length > 0 && (
          <p>
            <strong>Pressure</strong> · {reading.friction.join(' ')}
          </p>
        )}
        {tone === 'No clear lean' && (
          <p>
            Neither a support nor a pressure condition matched. Consider the themes below without assigning a
            direction.
          </p>
        )}
        <p className="outlook-action">
          <strong>Try this</strong> · {minor.action}
        </p>
        <details>
          <summary>How to read this period</summary>
          <p>
            These are simplified study rules. Support comes from the lord occupying H1, 4, 5, 7, 9, 10 or 11,
            exaltation, own sign or a possible cancellation of debilitation. H6, 8 or 12, debilitation and
            combustion suggest pressure. Rahu and Ketu use their own house and the condition of their sign
            ruler.
          </p>
          <p>
            Count from the major lord’s sign to the minor lord’s sign, including both. The 5th or 9th adds
            support. The 6th, 8th or 12th adds pressure. Both kinds of clues give a mixed reading.
          </p>
          <p>
            Birth Nakshatra · {rows[1].star.name} {rows[1].star.pada} · {data.settings.year ?? 365.25} days
            per year. The window runs from birth for 120 Dasha years. Picking a date uses local noon within
            that window. Period buttons use the start of the interval.
          </p>
          <p>
            Subperiod starts {precise.format(period.from)} and ends {precise.format(period.to)} in {zone}. The
            end belongs to the next period.
          </p>
        </details>
      </section>
      {next && (
        <section className="panel prediction-card" aria-label="Next period change">
          <div className="prediction-label">
            Next change · {precise.format(after.from)} · {zone}
          </div>
          <h3>
            {major.name} / {minor.name} → {next.major.name} / {next.minor.name}
          </h3>
          <p>
            {next.major.i === major.i
              ? major.name + ' continues as the major lord.'
              : 'Both levels change. ' +
                next.major.name +
                ' begins a major period focused on ' +
                houseThemes[next.major.home - 1].toLowerCase() +
                '.'}{' '}
            {next.minor.home === minor.home
              ? 'The immediate focus stays in H' +
                minor.home +
                ' with a new emphasis on ' +
                next.minor.theme.toLowerCase() +
                '.'
              : 'The immediate focus moves from ' +
                houseThemes[minor.home - 1].toLowerCase() +
                ' to ' +
                houseThemes[next.minor.home - 1].toLowerCase() +
                '.'}
          </p>
          <p>
            <strong>Overall reading</strong> ·{' '}
            {next.tone === tone ? tone + ' continues' : tone + ' → ' + next.tone}
          </p>
          <div className="row">
            <button type="button" className="text-btn" onClick={() => follow(after.from)}>
              Read next period →
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                jump(after.from);
                area(next.minor.home);
                view('Life areas');
                requestAnimationFrame(() =>
                  document.getElementById('prediction-title')?.scrollIntoView({ block: 'start' }),
                );
              }}
            >
              Explore next focus · H{next.minor.home}
            </button>
          </div>
        </section>
      )}
      <section className="panel" aria-label="Reading the scores">
        <h3>How the scores affect this reading</h3>
        <p>
          Birth Tara suggests a theme. Shadbala describes how readily it may show up, including challenges.
          Ashtakavarga describes support as the lord crosses a sign on the selected date. These details refine
          the examples and leave the period label unchanged.
        </p>
        <p className="prediction-meta">
          Compare the planet with {bavMidpoint} BAV points and the sign with {savBenchmark} SAV points. Higher
          suggests more support. The transit can change within the same Dasha.
        </p>
      </section>
      <div className="prediction-grid">
        <LordCard
          lord={major}
          title={same ? 'Mahadasha and Antardasha' : 'Mahadasha'}
          range={range(period.majorStart, period.majorEnd)}
          strength={strength?.[major.i]}
          transit={transitAt(major.i)}
          date={fmt.format(stamp)}
        />
        {!same && (
          <LordCard
            lord={minor}
            title="Antardasha"
            range={range(period.from, period.to)}
            strength={strength?.[minor.i]}
            transit={transitAt(minor.i)}
            date={fmt.format(stamp)}
          />
        )}
      </div>
      <section className="panel" aria-label="Subperiod comparison">
        <h3>Within {major.name} Mahadasha</h3>
        <p>
          Each bar shows a subperiod within this Mahadasha. The line marks your selected time. Tap a row to
          read it.
        </p>
        {subs.map((p) => {
          const pair = pairReading(major, lords[p.minor]);
          return (
            <button
              key={p.from}
              type="button"
              className="outlook-row"
              aria-pressed={p === period}
              onClick={() => follow(p.from)}
            >
              <span>
                <strong>{pair.minor.name}</strong>
                {p.from <= today && today < p.to ? ' · Now' : ''}
                <small>
                  {range(p.from, p.to)} · {duration(p)}
                  {p === period ? ' · ' + scale(p, p, stamp)?.elapsed + '% elapsed' : ''}
                </small>
              </span>
              <span className="tone" data-tone={pair.tone}>
                {pair.tone}
              </span>
              <PeriodBar span={p} frame={{ from: period.majorStart, to: period.majorEnd }} at={stamp} />
            </button>
          );
        })}
      </section>
    </>
  );
}
