import { BinaryChoice } from '../../components/BinaryChoice';
import { useState, useMemo } from 'react';
import { house, signOf } from '../../astrology/analysis';
import { dateISO } from '../../astrology/calendar';
import { signs } from '../../astrology/chart';
import { instantFor, levels, seeds, type Basis, type Segment } from '../../astrology/dashas';
import type { Division } from '../../astrology/divisions';
import { kalachakra } from '../../astrology/kalachakra';
import { defaultDivision, signChoices as choices, type SignChoice } from '../../astrology/signSystems';
import { rasiDasha, type SignSystem, type Choices } from '../../astrology/rasiDasha';
import { planets, sky, type Sky } from '../../astrology/sky';
import { localDate } from '../../locations/places';
import { resolveWall } from '../../locations/time';
import { PeriodTable } from '../timing/PeriodTable';
import { Grid } from '../reports/ReportSections';
import { Choice, Varga } from './Controls';
import { PeriodVisits } from './PeriodVisits';
import { EventChart, instant } from './EventChart';

const auto = 'Automatic';
function Priority({
  label,
  items,
  rank = [],
  set,
}: {
  label: string;
  items: string[];
  rank?: number[];
  set: (order: number[]) => void;
}) {
  return (
    <fieldset className="strength-order">
      <legend>{label}</legend>
      {items.map((item, i) => {
        const index = rank.indexOf(i);
        return (
          <button
            type="button"
            key={item}
            aria-pressed={index !== -1}
            onClick={() => set(index === -1 ? [...rank, i] : rank.filter((j) => j !== i))}
          >
            {index === -1 ? '' : index + 1 + ' · '}
            {item}
          </button>
        );
      })}
    </fieldset>
  );
}
function Judges({
  opt,
  edit,
  system,
  id,
  chart,
}: {
  opt: Choices;
  edit: (x: Choices) => void;
  system: SignSystem;
  id: Division;
  chart: ReturnType<typeof rasiDasha>;
}) {
  const { power, natal, anchor } = chart;
  const change = (v: Choices) => edit({ ...opt, ...v });
  const indices = Array.from({ length: 6 }, (_, k) => k);
  const lord = (x: number, birth = false) => {
    const key = x === 7 ? 'scorpio' : 'aquarius';
    const selected = (birth ? opt.natal : opt)?.[key];
    return (
      <Choice
        key={key}
        label={(birth ? 'Birth ' : id + ' ') + signs[x] + ' lord'}
        items={[auto, ...(x === 7 ? ['Mars', 'Ketu'] : ['Saturn', 'Rahu'])]}
        value={selected === undefined ? auto : planets[selected]}
        set={(name) => {
          const value = name === auto ? undefined : planets.indexOf(name);
          change(birth ? { natal: { ...opt.natal, [key]: value } } : { [key]: value });
        }}
      />
    );
  };
  return (
    <details>
      <summary>Inspect or change strengths</summary>
      <p>
        Scorpio · {planets[power.rulers[7]]} · Aquarius · {planets[power.rulers[10]]}
      </p>
      {system === 'Narayana' && id !== 'D1' && (
        <p>
          Birth seed · {signs[anchor]} · {planets[natal.rulers[anchor]]} in{' '}
          {signs[power.p[natal.rulers[anchor]]]} in {id}
        </p>
      )}
      <div className="fields">
        {lord(7)}
        {lord(10)}
        {system === 'Narayana' && id !== 'D1' && [7, 10].includes(anchor) && lord(anchor, true)}
        {system !== 'Drig' && (
          <>
            <Choice
              label="First sign"
              items={[auto, ...signs]}
              value={opt.start === undefined ? auto : signs[opt.start]}
              set={(v) => change({ start: v === auto ? undefined : signs.indexOf(v) })}
            />
            <Choice
              label="Direction"
              items={[auto, 'Forward', 'Backward']}
              value={opt.direction === undefined ? auto : opt.direction === 1 ? 'Forward' : 'Backward'}
              set={(v) => change({ direction: v === auto ? undefined : v === 'Forward' ? 1 : -1 })}
            />
          </>
        )}
        {indices.map((k) => (
          <Choice
            key={k}
            label={signs[k] + ' vs ' + signs[k + 6]}
            value={signs[opt.opposites?.[k] ?? -1] ?? auto}
            items={[auto, signs[k], signs[k + 6]]}
            display={(v) => (v === auto ? 'Auto · ' + signs[power.axis(k)] : v)}
            set={(v) => {
              const opposites = opt.opposites?.slice() ?? [];
              opposites[k] = signs.indexOf(v);
              change({ opposites });
            }}
          />
        ))}
      </div>
      {(['Narayana', 'Lagnaamsaka', 'Padanaathaamsa', 'Sudasa'].includes(system) ||
        system.includes('Kendradi')) && (
        <Choice
          buttons
          label="Progression rule"
          items={[auto, 'Regular', 'Saturn', 'Ketu']}
          value={opt.exception ?? auto}
          display={(v) => (v === auto ? 'Auto · ' + chart.rule : v)}
          set={(v) => change({ exception: v === auto ? undefined : (v as Choices['exception']) })}
        />
      )}
      <p>
        Tap in order, strongest first. Tap again to unrank. Unranked pairs use the factors below. Specific
        lord and opposite choices take priority.
      </p>
      <Priority
        label="Sign priority"
        items={signs}
        rank={opt.signOrder}
        set={(signOrder) => change({ signOrder })}
      />
      <Priority
        label="Planet priority"
        items={planets}
        rank={opt.planetOrder}
        set={(planetOrder) => change({ planetOrder })}
      />
      <p>
        Planet ranks break co-lord and Jaimini candidate choices. Sign ranks apply when the system compares
        signs. Rankings reset when you change systems.
      </p>
      <button
        type="button"
        className="text-btn"
        onClick={() => edit({ house: opt.house, reverseDual: opt.reverseDual })}
      >
        Reset strengths
      </button>
      <Grid
        title="Sign strength factors"
        headers={[
          'Sign',
          'Lord',
          'Occupants',
          'Support',
          'Exalted',
          'Parity change',
          'Mode rank',
          'Lord arc',
        ]}
        rows={signs.map((n, j) => [
          n,
          planets[power.rulers[j]],
          ...power.score(j).map((x, k) => (k === 5 ? x.toFixed(3) : String(x))),
        ])}
      />
      <p>
        Compare columns from left to right. A greater value resolves the first difference. Overrides apply to
        this study only.
      </p>
    </details>
  );
}

function local(date: string, time: string, zone: string) {
  try {
    return resolveWall(date, time, zone);
  } catch {
    return [];
  }
}
export function SignPeriods({
  data: s,
  system,
  pick,
}: {
  data: Sky;
  system: SignChoice;
  pick: (s: SignChoice) => void;
}) {
  const [last, remember] = useState(system);
  const [id, select] = useState<Division>(defaultDivision(system)),
    [opt, edit] = useState<Choices>({});
  const [seed, start] = useState('Moon'),
    [basis, set] = useState<Basis>(system === 'Sudarsana Chakra' ? 'Solar angle' : 'Fixed days');
  const [date, setDate] = useState(dateISO(localDate(new Date(s.at), s.site.zone))),
    [time, clock] = useState(
      new Date(s.at).toLocaleTimeString('en-GB', { timeZone: s.site.zone, hourCycle: 'h23' }),
    ),
    [zone, place] = useState(s.site.zone);
  const [which, choose] = useState('First'),
    [depth, show] = useState(0);
  if (last !== system) {
    remember(system);
    edit({});
    if (defaultDivision(system) !== 'D1' || defaultDivision(last) !== 'D1') select(defaultDivision(system));
    set(system === 'Sudarsana Chakra' ? 'Solar angle' : 'Fixed days');
  }
  const origins = useMemo(() => seeds(s), [s]);
  const kala = system === 'Kalachakra',
    solar = system === 'Sudarsana Chakra';
  const k = kalachakra(origins[seed] ?? s.longitudes[1]);
  const r = rasiDasha(s, id, system === 'Kalachakra' ? 'Narayana' : system, opt);
  const data = kala ? k : r;
  const times = local(date, time, zone);
  const t = times[which === 'Second' && times.length > 1 ? 1 : 0];
  const fmt = (x: number) => instant(x, times.length ? zone : s.site.zone);
  const when = (v: number) => instantFor(s, v, basis, s.settings.year ?? 365.25);
  const dated = (item: Segment) => ({ ...item, from: when(item.first), to: when(item.last) });
  const path: ReturnType<typeof dated>[] = [];
  const list = data.rows.map(dated);
  let sub = list;
  if (t >= s.at)
    for (let j = 0; j < levels.length; j++) {
      const period = sub.find((x) => x.from <= t && t < x.to);
      if (!period) break;
      path.push(period);
      if (j < levels.length - 1) sub = data.children(period).map(dated);
    }
  const shown = path[depth] ?? path[0];
  const transit = shown ? sky(t, s.site, s.settings) : undefined;
  const table = (title: string, rows: typeof list) => (
    <PeriodTable
      title={title}
      at={shown ? t : undefined}
      fmt={fmt}
      rows={rows.map((r, i) => ({
        ...r,
        name: i + 1 + ' · ' + signs[r.lord],
        note: String(+(r.last - r.first).toFixed(5)) + ' years',
      }))}
    />
  );
  return (
    <section className="panel report">
      <h2>Sign periods</h2>
      <div className="fields">
        <Choice buttons label="Sign system" value={system} items={choices} set={pick} />
        {kala ? (
          <Choice label="Kalachakra seed" items={Object.keys(origins)} set={start} value={seed} />
        ) : system === 'Rudramsa Mandooka' ? null : (
          <Varga
            label="Period division"
            value={id}
            set={(v) => {
              select(v);
              edit({});
            }}
          />
        )}
        <Choice
          label="Year measure"
          items={['Fixed days', 'Solar angle', '360 Tithis']}
          value={basis}
          set={set}
        />
        {system === 'Shoola' && (
          <Choice
            label="Shoola house"
            items={signs.map((_, j) => String(j + 1))}
            set={(v) => edit({ ...opt, house: +v })}
            value={String(opt.house ?? 1)}
          />
        )}
        {solar && (
          <Choice
            label="Count houses from"
            items={['Lagna', 'Sun', 'Moon']}
            value={opt.reference === undefined ? 'Lagna' : planets[opt.reference]}
            set={(v) => edit({ reference: v === 'Lagna' ? undefined : planets.indexOf(v) })}
          />
        )}
      </div>
      {kala ? (
        <p>
          {k.star.name} · Pada {k.star.pada} · {k.reverse ? 'Apasavya' : 'Savya'} {k.second ? 2 : 1} · Deha{' '}
          {signs[k.deha]} · Jeeva {signs[k.jeeva]} · {k.span} years in the original quarter.
        </p>
      ) : (
        <>
          {system === 'Drig' && (
            <BinaryChoice value={!!opt.reverseDual} set={(enabled) => edit({ ...opt, reverseDual: enabled })}>
              For dual rising signs, use houses 9, 8 and 7 instead of 9, 10 and 11
            </BinaryChoice>
          )}
          {new Set(r.order).size < 12 && <p>This Drig sequence repeats two signs.</p>}
          <p>
            Starts in {signs[r.start]} ·{' '}
            {system === 'Drig' ? 'Sign aspect groups' : r.direction === 1 ? 'Forward' : 'Backward'} ·{' '}
            {r.rows.length} periods
          </p>
          {r.note && <p>{r.note}</p>}
          {!solar && (
            <Judges
              chart={r}
              opt={opt}
              edit={edit}
              system={system}
              id={system === 'Lagnaamsaka' ? 'D1' : id}
            />
          )}
        </>
      )}
      <h3>Look up an event</h3>
      <div className="fields">
        <label>
          Event date
          <input
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Event time
          <input type="time" step="1" value={time} onChange={(e) => clock(e.target.value)} />
        </label>
        <label>
          Event time zone
          <input value={zone} onChange={(e) => place(e.target.value)} />
        </label>
        {times.length > 1 && (
          <Choice label="Repeated time" items={['First', 'Second']} value={which} set={choose} />
        )}
      </div>
      {!times.length ? (
        <p role="alert">Check the event date, local time and time zone.</p>
      ) : !shown || !transit ? (
        <p>Select a time from birth through the periods below.</p>
      ) : (
        <>
          <PeriodTable
            title="Running signs"
            at={t}
            nested
            selected={depth}
            fmt={fmt}
            select={show}
            rows={path.map((r, i) => ({ ...r, name: signs[r.lord], note: levels[i] }))}
          />
          <Grid
            title="Transits from period signs"
            headers={['Planet', ...path.slice(0, 2).map((x, j) => levels[j] + ' · ' + signs[x.lord])]}
            rows={[4, 6, 7, 8].map((i) => [
              planets[i],
              ...path.slice(0, 2).map((x) => 'H' + house(signOf(transit.longitudes[i]), x.lord)),
            ])}
          />
          <PeriodVisits
            at={t}
            zone={zone}
            settings={s.settings}
            ranges={path.slice(0, 2).map((p) => ({ ...p, origin: p.lord, name: signs[p.lord] }))}
          />
          <Choice
            buttons
            label="Inspect sign period"
            items={levels.slice(0, path.length)}
            value={levels[depth] ?? levels[0]}
            set={(v) => show(levels.indexOf(v))}
          />
          <details>
            <summary>Sign entry · {signs[shown.lord]}</summary>
            <EventChart data={s} at={shown.from} duration={shown.to - shown.from} />
          </details>
          {depth < 5 && table('Sign subdivisions', data.children(shown).map(dated))}
        </>
      )}
      {table('Major sign periods', list)}
      <p>
        All dates use {times.length ? zone : s.site.zone}. A partly elapsed period shows its actual start.
        Deeper levels repeat the same subdivision convention. Dates outside 1900–2100 are extrapolations.
      </p>
    </section>
  );
}
