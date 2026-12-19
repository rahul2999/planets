import { useRef, useState } from 'react';
import { combinations } from '../../astrology/analysis';
import { groupOf, evidence } from '../../astrology/rules';
import { chartFor } from '../../astrology/varga';
import type { Sky } from '../../astrology/sky';
import { Kundli } from '../charts/Kundli';

export function Rules({ data }: { data: Sky }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [search, find] = useState('');
  const [group, show] = useState('');
  const [selected, select] = useState('Manglik');
  const all = combinations(data);
  const results = all.filter(
    ([name, , rule]) =>
      (!group || groupOf(name) === group) &&
      (name + ' ' + rule).toLowerCase().includes(search.trim().toLowerCase()),
  );
  const chart = chartFor(data, 'D1');
  const active =
    results.find(([n]) => n === selected) ?? results.find(([n]) => groupOf(n) === 'Dosha checks');
  const info = active && evidence(data, active[0]);
  return (
    <section className="panel report">
      <h2>Yogas and Doshas</h2>
      <p>
        Inspect the conditions behind a placement. These rules vary by tradition and do not predict individual
        outcomes.
      </p>
      <div className="fields">
        <label>
          Find a rule
          <input type="search" value={search} onChange={(e) => find(e.target.value)} />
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
      {active && info && (
        <details ref={panel} key={active[0]} open={!!group || !!search}>
          <summary>
            Inspect {active[0]} · {active[1] ? 'Matched' : 'Unmatched'}
          </summary>
          <p>{active[2]}</p>
          {info.checks.map(([label, hit]) => (
            <p key={label}>
              <strong>{hit ? 'Met' : 'Missing'}</strong> · {label}
            </p>
          ))}
          <p>{info.scope}</p>
          <div className="rule-chart">
            <Kundli
              {...chart}
              selected={chart.bodies[info.bodies[0]]}
              onSelect={() => {}}
              highlight={info.bodies}
              east={false}
              south={false}
              symbols={false}
            />
          </div>
          <p>
            Highlighted in D1 ·{' '}
            {info.bodies.map((i) => chart.bodies[i].name + ' H' + chart.bodies[i].house).join(', ')}
          </p>
        </details>
      )}
      {[true, false].map((hit) => (
        <details key={String(hit) + group + search} open={hit || !!search || !!group}>
          <summary>
            {hit ? 'Matched' : 'Unmatched'} ({results.filter((r) => r[1] === hit).length})
          </summary>
          {results
            .filter((r) => r[1] === hit)
            .map(([name, , rule]) => (
              <p key={name}>
                <strong>{name}</strong> · {rule}
                {groupOf(name) === 'Dosha checks' && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      show('Dosha checks');
                      select(name);
                      requestAnimationFrame(() => {
                        const el = panel.current;
                        if (el) {
                          el.open = true;
                          el.querySelector('summary')?.focus();
                          el.scrollIntoView({ block: 'center' });
                        }
                      });
                    }}
                  >
                    Show {name} in D1
                  </button>
                )}
              </p>
            ))}
        </details>
      ))}
    </section>
  );
}
