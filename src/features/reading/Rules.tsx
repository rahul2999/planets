import { yogaNumber } from '../../astrology/yogas/indexed';
import { ButtonRow } from '../../components/ButtonRow';
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { combinations, conditions, dignity, type Combination } from '../../astrology/analysis';
import { groupOf, evidence } from '../../astrology/rules';
import { chartFor } from '../../astrology/varga';
import { mansion, type Sky } from '../../astrology/sky';
import { Kundli } from '../charts/Kundli';
import { matchesQuery, normalizeSearch } from './ruleSearch';
import { ReadingNote, RuleMeaning } from './RuleMeaning';

const indexLabel = 'Yoga index · ' + yogaNumber.size;
const houseThemes = [
  'Identity and self-expression',
  'Speech, family and resources',
  'Initiative, skills and siblings',
  'Home and roots',
  'Learning and creativity',
  'Service, routines and obstacles',
  'Partnerships and agreements',
  'Change and shared resources',
  'Beliefs, teachers and travel',
  'Work and public roles',
  'Friends, gains and goals',
  'Rest, retreat and expenses',
];

interface RuleProps {
  label: string;
  natal?: Sky;
  data: Sky;
  result: Combination;
  chart: ReturnType<typeof chartFor>;
}

function RuleDetail({ data, result, chart, natal, label }: RuleProps) {
  const [name, hit, , participants] = result;
  const info = participants ? undefined : evidence(data, name);
  const bodies = participants ?? info?.bodies ?? [];
  const positions = conditions(natal ?? data);
  return (
    <div className="rule-detail">
      <strong>
        Inspect {name} · {hit ? 'Matched' : 'Unmatched'}
      </strong>
      {info?.checks.map(([label, met]) => (
        <p key={label}>
          <strong>{met ? 'Met' : 'Missing'}</strong> · {label}
        </p>
      ))}
      {info && <p>{info.scope}</p>}
      <div className="rule-chart">
        <Kundli
          {...chart}
          selected={chart.bodies[bodies[0]]}
          onSelect={() => {}}
          highlight={bodies}
          east={false}
          south={false}
          symbols={false}
        />
      </div>
      <dl>
        {bodies.map((i) => {
          const body = chart.bodies[i];
          const state = dignity(i, body.index);
          const star = mansion(data.longitudes[i]);
          return (
            <div key={body.name}>
              <dt>
                {body.name} · H{body.house}
              </dt>
              <dd>
                {body.sign} {body.position}
                {state && ' · ' + state}
                {positions[i]?.combust && ' · Combust'}
                <small>
                  {star.name} · Pada {star.pada} · {houseThemes[body.house - 1]}
                </small>
              </dd>
            </div>
          );
        })}
      </dl>
      <p>
        H means house, counted from the rising sign in {label}. Planet strength, aspects and Dasha periods can
        change how astrologers interpret a match.
      </p>
      {bodies.some((i) => positions[i]?.combust) && (
        <p>Combust means close to the Sun. Some traditions give that planet less weight.</p>
      )}
    </div>
  );
}

function RuleCard(props: RuleProps) {
  const { result, chart, label } = props;
  const [name, hit, , participants] = result;
  const [open, expand] = useState(false);
  const group = groupOf(name);
  return (
    <article className="rule-reading" aria-label={name}>
      <div className="row">
        <h3>{name}</h3>
        <small>{hit ? group : 'Reference only'}</small>
      </div>
      <RuleMeaning result={result} />
      {(hit || !participants) && (
        <button type="button" className="text-btn" aria-expanded={open} onClick={() => expand(!open)}>
          {participants ? (
            <span>
              <span className="sr-only">{name} · </span>
              {label} ·{' '}
              {participants.map((i) => chart.bodies[i].name + ' H' + chart.bodies[i].house).join(' · ')}
            </span>
          ) : (
            (open ? 'Hide ' : 'Show ') + name + ' in ' + label
          )}
          {open ? <ChevronUp /> : <ChevronDown />}
        </button>
      )}
      {open && <RuleDetail {...props} />}
    </article>
  );
}

export function Rules({
  data,
  all,
  natal,
  label,
  switcher,
  title,
}: {
  data: Sky;
  all: Combination[];
  natal?: Sky;
  label: string;
  switcher?: ReactNode;
  title?: string;
}) {
  const natalHits = useMemo(
    () => (natal && natal !== data ? combinations(natal).filter((r) => r[1]) : null),
    [natal, data],
  );
  const baseline = natalHits && new Set(natalHits.map((r) => r[0]));
  const [mode, compare] = useState('All');
  const [expanded, unfold] = useState(false);
  const matches = all.filter((r) => r[1]);
  const changes = baseline
    ? {
        [label + ' only']: matches.filter(([name]) => !baseline.has(name)),
        Both: matches.filter(([name]) => baseline.has(name)),
        'D1 only': all.filter(([name, hit]) => !hit && baseline.has(name)),
      }
    : null;
  const active = changes?.[mode] ?? all;
  const comparingD1 = !!changes && mode === 'D1 only';
  const source = comparingD1 && natal ? natal : data;
  const scope = comparingD1 ? 'D1' : label;
  const [search, find] = useState('');
  const [group, show] = useState('');
  const query = normalizeSearch(search);
  const selected =
    comparingD1 && natalHits ? natalHits.filter((r) => active.some((a) => a[0] === r[0])) : active;
  const inGroup = (name: string) =>
    group === indexLabel ? yogaNumber.has(name) : !group || groupOf(name) === group;
  const results = selected.filter((r) => inGroup(r[0]) && matchesQuery(r, query));
  const chart = chartFor(source, 'D1');
  return (
    <section className="panel report rule-list">
      <h2 id="yoga-title" tabIndex={-1}>
        Yogas and Doshas
      </h2>
      {switcher}
      <p className="yoga-count">
        <strong>
          {title ?? label} · {matches.length} matches
        </strong>{' '}
        across {all.length} rules.
      </p>
      {changes && (
        <>
          <ButtonRow
            label="Compare with D1"
            items={['All', ...Object.keys(changes)]}
            value={mode in changes ? mode : 'All'}
            set={compare}
            display={(v) => (v === 'All' ? 'All' : v + ' · ' + changes[v].length)}
            accessible={(v) => v}
          />
          {comparingD1 && <p role="status">Showing birth chart evidence for matches absent in {label}.</p>}
        </>
      )}
      <details className="rule-help">
        <summary>How these rules work</summary>
        <p>
          Houses use the original Lagna of this chart. Changing the first house on a diagram leaves these
          results unchanged.
        </p>
        {changes && (
          <p>
            Compare sign patterns with D1. Combustion and any required natal D9 placements stay tied to the
            birth chart. Kala Sarpa uses the natal node axis and is excluded here.
          </p>
        )}
        <p>
          The Yoga index gives one number to each selected definition. Search by number, such as Y1. All
          groups also includes alternate readings, individual exchanges, conjunctions and Doshas.
        </p>
        <ReadingNote />
      </details>
      <div className="fields">
        <label>
          Find a rule
          <input
            type="search"
            placeholder="Name, Y number, theme or source"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
        </label>
        <ButtonRow
          caption
          label="Rule group"
          value={group}
          set={show}
          items={['', indexLabel, ...new Set(all.map(([name]) => groupOf(name)))]}
          display={(v) => v || 'All groups'}
        />
      </div>
      {group === indexLabel && (
        <p>Search Y1 to Y{yogaNumber.size} or open a match. Numbers identify definitions in Planets.</p>
      )}
      {!results.length && <p role="status">No matching rules.</p>}
      {[true, false].map((hit) => {
        const items = results.filter((r) => r[1] === hit);
        if (!items.length) return null;
        return (
          <details
            key={String(hit) + group + query + scope + mode}
            open={hit || !!query || (!!group && group !== indexLabel)}
            onToggle={(e) => {
              if (!hit) unfold(e.currentTarget.open);
            }}
          >
            <summary>
              {hit ? 'Matched' : 'Unmatched'} ({items.length})
            </summary>
            {!hit && <p>These rules do not match this chart. Their meanings are included for comparison.</p>}
            {(hit || expanded || !!query || (!!group && group !== indexLabel)) && (
              <div className="rule-grid">
                {items.map((result) => (
                  <RuleCard
                    natal={natal}
                    key={result[0]}
                    label={scope}
                    data={source}
                    chart={chart}
                    result={result}
                  />
                ))}
              </div>
            )}
          </details>
        );
      })}
    </section>
  );
}
