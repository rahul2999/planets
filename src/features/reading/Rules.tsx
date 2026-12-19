import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { conditions, dignity, type Combination } from '../../astrology/analysis';
import { groupOf, evidence } from '../../astrology/rules';
import { chartFor } from '../../astrology/varga';
import type { Sky } from '../../astrology/sky';
import { Kundli } from '../charts/Kundli';
import { interpretations } from './interpretations';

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
  data: Sky;
  result: Combination;
  chart: ReturnType<typeof chartFor>;
}

function RuleDetail({ data, result, chart }: RuleProps) {
  const [name, hit, , participants] = result;
  const info = participants ? undefined : evidence(data, name);
  const bodies = participants ?? info?.bodies ?? [];
  const positions = conditions(data);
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
          return (
            <div key={body.name}>
              <dt>
                {body.name} · H{body.house}
              </dt>
              <dd>
                {body.sign} {body.position}
                {state && ' · ' + state}
                {positions[i]?.combust && ' · Combust'}
                <small>{houseThemes[body.house - 1]}</small>
              </dd>
            </div>
          );
        })}
      </dl>
      <p>
        H means house, counted from the rising sign in D1. Planet strength, aspects and Dasha periods can
        change how astrologers interpret a match.
      </p>
      {bodies.some((i) => positions[i]?.combust) && (
        <p>Combust means close to the Sun. Some traditions give that planet less weight.</p>
      )}
    </div>
  );
}

function RuleCard(props: RuleProps) {
  const { result, chart } = props;
  const [name, hit, rule, participants] = result;
  const [open, expand] = useState(false);
  const { benefit, challenge } = interpretations[name];
  const group = groupOf(name);
  return (
    <article className="rule-reading" aria-label={name}>
      <div className="row">
        <h3>{name}</h3>
        <small>{hit ? group : 'Reference only'}</small>
      </div>
      <p className="rule-definition">{rule}</p>
      <p>
        <strong>{group === 'Dosha checks' ? 'Constructive response' : 'Potential benefit'}</strong> ·{' '}
        {benefit}
      </p>
      <p>
        <strong>Possible challenge</strong> · {challenge}
      </p>
      {(hit || !participants) && (
        <button type="button" className="text-btn" aria-expanded={open} onClick={() => expand(!open)}>
          {participants ? (
            <span>
              <span className="sr-only">{name} · </span>
              D1 · {participants.map((i) => chart.bodies[i].name + ' H' + chart.bodies[i].house).join(' · ')}
            </span>
          ) : (
            (open ? 'Hide ' : 'Show ') + name + ' in D1'
          )}
          {open ? <ChevronUp /> : <ChevronDown />}
        </button>
      )}
      {open && <RuleDetail {...props} />}
    </article>
  );
}

export function Rules({ data, all }: { data: Sky; all: Combination[] }) {
  const [search, find] = useState('');
  const [group, show] = useState('');
  const query = search.trim().toLowerCase();
  const results = all.filter(([name, , rule]) => {
    const { benefit, challenge } = interpretations[name];
    return (
      (!group || groupOf(name) === group) &&
      [name, rule, benefit, challenge].some((text) => text.toLowerCase().includes(query))
    );
  });
  const chart = chartFor(data, 'D1');
  return (
    <section className="panel report rule-list">
      <h2 id="yoga-title" tabIndex={-1}>
        Yogas and Doshas
      </h2>
      <p>
        Benefits reflect traditional readings. Challenges and responses are prompts for reflection. A match
        describes a placement and cannot predict an outcome.
      </p>
      <div className="fields">
        <label>
          Find a rule
          <input
            type="search"
            placeholder="Name or theme"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
        </label>
        <label>
          Rule group
          <select value={group} onChange={(e) => show(e.target.value)}>
            <option value="">All groups</option>
            {[...new Set(all.map(([name]) => groupOf(name)))].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      {!results.length && <p role="status">No matching rules.</p>}
      {[true, false].map((hit) => {
        const items = results.filter((r) => r[1] === hit);
        if (!items.length) return null;
        return (
          <details key={String(hit) + group + query} open={hit || !!query || !!group}>
            <summary>
              {hit ? 'Matched' : 'Unmatched'} ({items.length})
            </summary>
            {!hit && <p>These rules do not match this chart. Their meanings are included for comparison.</p>}
            <div className="rule-grid">
              {items.map((result) => (
                <RuleCard key={result[0]} data={data} chart={chart} result={result} />
              ))}
            </div>
          </details>
        );
      })}
    </section>
  );
}
