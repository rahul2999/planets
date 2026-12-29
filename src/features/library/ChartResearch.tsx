import { useEffect, useMemo, useState } from 'react';
import { karakaRoles } from '../../astrology/indicators';
import { vargas, type Division } from '../../astrology/divisions';
import { planets, stars, position } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { type Birth, describeBirth } from '../birth/birth';
import type { HomePair } from '../reading/comparison';
import type { RecordEntry } from './library';
import { initialQuery, matchingPlacements, practice, researchSky, type ResearchQuery } from './research';

type Item = { birth: Birth; id?: string };
export type ResearchActions = {
  compare: (pair: HomePair, division: Division) => void;
  read: (birth: Birth, id: string | undefined, eight: boolean) => void;
};
const examples: Item[] = practice.map((birth) => ({ birth }));
const choice = (e: Item) => (e.id ? { id: e.id } : { birth: e.birth });

export function Research({
  entries,
  actions,
  hidden,
  close,
}: {
  entries: RecordEntry[];
  actions: ResearchActions;
  hidden: boolean;
  close: () => void;
}) {
  const [source, select] = useState(entries.length ? 'Saved' : 'Practice');
  const [q, set] = useState(initialQuery);
  const [pair, pick] = useState<Item[]>([]);
  const [limit, show] = useState(10);
  const [count, scan] = useState(16);
  const list: Item[] = source === 'Saved' ? entries : examples;
  useEffect(() => {
    if (count >= list.length) return;
    const timer = window.setTimeout(() => scan((n) => n + 16), 12);
    return () => window.clearTimeout(timer);
  }, [list, count]);
  const rows = useMemo(
    () => list.slice(0, count).map((item, index) => ({ item, index, data: researchSky(item.birth) })),
    [list, count],
  );
  const matches = useMemo(
    () =>
      rows.flatMap(({ item, index, data }) => {
        if (!data) return [];
        const hits = matchingPlacements(data, q);
        return hits.length ? [{ item, index, hits }] : [];
      }),
    [rows, q],
  );
  const total = matches.reduce((n, m) => n + m.hits.length, 0);
  const skipped = rows.filter((row) => !row.data).length;
  const roles = karakaRoles.filter(([code]) => q.eight || code !== 'PiK');
  const change = (patch: Partial<ResearchQuery>) => {
    set({ ...q, ...patch });
    show(10);
  };
  const label = (item: Item, index: number) =>
    hidden ? 'Chart ' + (index + 1) : item.birth.name || item.birth.place;
  return (
    <section className="panel report research">
      <div className="row">
        <h1>Research charts</h1>
        <button className="text-btn" type="button" onClick={close}>
          Back to saved charts
        </button>
      </div>
      <ButtonRow
        label="Research source"
        items={['Saved', 'Practice']}
        value={source}
        set={(v) => {
          select(v);
          pick([]);
          scan(16);
          show(10);
        }}
      />
      {source === 'Practice' && (
        <p>Three fictional charts. They stay separate from your library unless you save one.</p>
      )}
      <ButtonRow
        label="Karaka scheme"
        items={['7 bodies', '8 bodies']}
        value={q.eight ? '8 bodies' : '7 bodies'}
        set={(v) =>
          change({ eight: v === '8 bodies', role: v === '7 bodies' && q.role === 'PiK' ? 'Any' : q.role })
        }
      />
      <p>
        Rank from D1.{' '}
        {q.eight ? 'Rahu counts backwards from 30°.' : 'The seven-body scheme combines the parental roles.'}{' '}
        Check the same planet’s star and Pada in {q.division}.
      </p>
      <ButtonRow
        caption
        label="Jaimini Karaka"
        value={q.role}
        items={['Any', ...roles.map((r) => r[0])]}
        display={(c) => (c === 'Any' ? c : roles.find((r) => r[0] === c)?.[1] + ' · ' + c)}
        set={(role) => change({ role })}
      />
      <ButtonRow
        caption
        label="Research planet"
        value={q.body}
        items={['Any', ...planets]}
        set={(body) => change({ body })}
      />
      <ButtonRow
        caption
        label="Research division"
        value={q.division}
        items={vargas}
        set={(division) => change({ division })}
      />
      <div className="fields">
        <label>
          Nakshatra
          <select value={q.star} onChange={(e) => change({ star: e.target.value })}>
            {['Any', ...stars].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <ButtonRow
          caption
          label="Research Pada"
          value={q.pada}
          items={['Any', '1', '2', '3', '4']}
          set={(pada) => change({ pada })}
        />
      </div>
      <div className="row">
        <strong role="status">
          {matches.length} of {list.length} {list.length === 1 ? 'chart' : 'charts'} · {total}{' '}
          {total === 1 ? 'placement' : 'placements'} · {q.eight ? 8 : 7} Karakas
        </strong>
        <button type="button" className="text-btn" onClick={() => change(initialQuery)}>
          Reset filters
        </button>
      </div>
      {count < list.length && (
        <p>
          Checking {count} of {list.length} charts…
        </p>
      )}
      {skipped > 0 && <p>{skipped} skipped. Research needs a place and one resolved birth time.</p>}
      {!matches.length && count >= list.length && <p>No matching charts. Change a filter or try Practice.</p>}
      {pair.length > 0 && (
        <div className="row">
          <span>
            {pair.map((item, i) => (i ? 'B · ' : 'A · ') + label(item, list.indexOf(item))).join(' / ')}
          </span>
          <button className="text-btn" type="button" onClick={() => pick([])}>
            Clear pair
          </button>
          <button
            type="button"
            className="primary"
            disabled={pair.length !== 2}
            onClick={() => actions.compare([choice(pair[0]), choice(pair[1])], q.division)}
          >
            Compare pair
          </button>
        </div>
      )}
      {matches.slice(0, limit).map(({ item, index, hits }) => (
        <article key={item.id ?? item.birth.name} aria-label={label(item, index)}>
          <div className="row">
            <button
              type="button"
              className="text-btn"
              onClick={() => actions.read(item.birth, item.id, q.eight)}
            >
              {label(item, index)} · Open
            </button>
            <button
              className="text-btn"
              type="button"
              aria-pressed={pair.includes(item)}
              disabled={!pair.includes(item) && pair.length === 2}
              onClick={() => pick(pair.includes(item) ? pair.filter((r) => r !== item) : [...pair, item])}
            >
              {pair.includes(item) ? 'Remove from pair' : 'Add to pair'}
            </button>
          </div>
          {!hidden && <small>{describeBirth(item.birth)}</small>}
          <ul>
            {hits.map(({ planet, role, star, angle }) => (
              <li key={planet}>
                <strong>
                  {planet} {role?.code}
                  {role?.tied && ' (tie)'}
                </strong>{' '}
                · {position(angle)} · {star.name} · Pada {star.pada}
              </li>
            ))}
          </ul>
        </article>
      ))}
      {matches.length > limit && (
        <button type="button" className="text-btn" onClick={() => show(limit + 10)}>
          Show more matches
        </button>
      )}
    </section>
  );
}
