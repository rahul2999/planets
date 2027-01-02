import {
  PublicControls,
  Evidence,
  useCatalogue,
  filterPeople,
  publicFilters,
  type PublicFilters,
} from './PublicCharts';
import { dataset } from './dataset';
import { saveFile } from '../../downloads/reports';
import { publicBirth, type Person } from './catalogue';
import { useEffect, useMemo, useState } from 'react';
import { karakaRoles } from '../../astrology/indicators';
import { vargas, type Division } from '../../astrology/divisions';
import { planets, stars, position } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { type Birth, describeBirth } from '../birth/birth';
import { Modal } from '../../components/Modal';
import { sameChoice, selectedBirth, type ChartChoice, type HomePair } from '../reading/comparison';
import type { RecordEntry } from '../library/library';
import { initialQuery, matchingPlacements, practice, researchSky, type ResearchQuery } from './research';

type Item = { birth: Birth; id?: string; person?: Person };
export type Study = { filters: PublicFilters; source: string; q: ResearchQuery; limit: number };
export const newStudy: Study = {
  filters: publicFilters,
  source: 'Public charts',
  q: initialQuery,
  limit: 10,
};
export type ResearchActions = {
  pair: HomePair;
  update: (pair: HomePair, division: Division) => void;
  read: (birth: Birth, id: string | undefined, eight: boolean) => void;
};
const examples: Item[] = practice.map((birth) => ({ birth }));
const choice = (e: Item) => (e.id ? { id: e.id } : { birth: e.birth });

export function Research({
  entries,
  actions,
  hidden,
  study,
  update,
}: {
  entries: RecordEntry[];
  actions: ResearchActions;
  hidden: boolean;
  study: Study;
  update: (study: Study) => void;
}) {
  const { source, q, limit } = study;
  const { pair } = actions;
  const [replacement, replace] = useState<ChartChoice>();
  const [count, scan] = useState(16);
  const isPublic = source === 'Public charts';
  const { catalogue, pending } = useCatalogue(isPublic);
  const publicRows = useMemo(
    () =>
      catalogue && isPublic
        ? filterPeople(catalogue.records, study.filters).map((person) => ({
            person,
            birth: publicBirth(person),
          }))
        : [],
    [catalogue, study.filters, isPublic],
  );
  const [ready, waiting] = useMemo(
    () => [
      publicRows.filter((r) => r.person.status !== 'New'),
      publicRows.filter((r) => r.person.status === 'New'),
    ],
    [publicRows],
  );
  const list: Item[] = isPublic ? ready : source === 'My charts' ? entries : examples;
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
    update({ ...study, q: { ...q, ...patch }, limit: 10 });
  };
  const label = (item: Item, index: number) =>
    hidden ? 'Chart ' + (index + 1) : item.birth.name || item.birth.place;
  const assign = (value: ChartChoice | null, i: number) => {
    actions.update(i === 0 ? [value, pair[1]] : [pair[0], value], q.division);
    replace(undefined);
  };
  function toggle(item: Item) {
    const next = choice(item);
    const index = pair.findIndex((c) => sameChoice(c, next));
    if (index >= 0) return assign(null, index);
    const empty = pair.findIndex((c) => !selectedBirth(c, entries));
    if (empty >= 0) return assign(next, empty);
    replace(next);
  }
  const slotLabel = (c: ChartChoice | null, i: number) => {
    const birth = selectedBirth(c, entries);
    return (
      (i ? 'B' : 'A') + ' · ' + (!birth ? 'Choose chart' : hidden ? 'Selected' : birth.name || birth.place)
    );
  };
  return (
    <section className="panel report research">
      <div className="row">
        <h1>Research charts</h1>
      </div>
      <ButtonRow
        label="Research source"
        items={['Public charts', 'My charts', 'Practice']}
        value={source}
        set={(v) => {
          update({ ...study, source: v, limit: 10 });
          scan(16);
        }}
      />
      {isPublic &&
        (catalogue ? (
          <PublicControls
            catalogue={catalogue}
            hidden={hidden}
            filters={study.filters}
            update={(filters) => update({ ...study, filters, limit: 10 })}
          />
        ) : (
          pending
        ))}
      {source === 'Practice' && (
        <p>Three fictional charts. They stay separate from your library unless you save one.</p>
      )}
      <details open={!isPublic} key={isPublic ? 'public' : 'personal'}>
        <summary>
          Placement filters · {q.division} · {q.body === 'Any' ? 'Any planet' : q.body}
          {q.star !== 'Any' ? ' · ' + q.star : ''}
        </summary>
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
      </details>
      <div className="row">
        <strong role="status">
          {matches.length} of {list.length} {list.length === 1 ? 'chart' : 'charts'} · {total}{' '}
          {total === 1 ? 'placement' : 'placements'} · {q.eight ? 8 : 7} Karakas
        </strong>
        <button
          type="button"
          className="text-btn"
          onClick={() => update({ ...study, q: initialQuery, filters: publicFilters, limit: 10 })}
        >
          Reset filters
        </button>
      </div>
      {isPublic && !hidden && catalogue && count >= list.length && matches.length > 0 && (
        <button
          className="text-btn"
          type="button"
          onClick={() => {
            const people = matches.flatMap(({ item }) => (item.person ? [item.person] : []));
            const divisions = Array.from(new Set<Division>(['D1', 'D9', q.division]));
            const result = dataset(catalogue, people, divisions);
            saveFile(
              'planets-public-matches.json',
              JSON.stringify({
                ...result,
                selection: {
                  placement: q,
                  grade: study.filters.grade,
                  review: study.filters.stage,
                  eligible: list.length,
                  matched: result.records.length,
                },
              }),
              'application/json',
            );
          }}
        >
          Export matches · JSON ({matches.length})
        </button>
      )}
      {count < list.length && (
        <p>
          Checking {count} of {list.length} charts…
        </p>
      )}
      {skipped > 0 && <p>{skipped} skipped. Research needs a place and one resolved birth time.</p>}
      {waiting.length > 0 && (
        <details className="evidence">
          <summary>{waiting.length} awaiting review · excluded from chart calculations</summary>
          {waiting.map(({ person }) => (
            <div key={person.id}>
              {!hidden && (
                <>
                  <strong>{person.name}</strong>
                  <div>
                    <Evidence person={person} />
                  </div>
                </>
              )}
            </div>
          ))}
        </details>
      )}
      {(!isPublic || catalogue) &&
        !matches.length &&
        !(waiting.length && !list.length) &&
        count >= list.length && <p>No matching charts. Change a filter or try Practice.</p>}
      {pair.some(Boolean) && (
        <div className="row research-pair">
          <span>{pair.map(slotLabel).join(' / ')}</span>
          <button className="text-btn" type="button" onClick={() => actions.update([null, null], q.division)}>
            Clear pair
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              location.hash = 'home/compare';
            }}
          >
            Review pair
          </button>
        </div>
      )}
      {replacement && (
        <Modal title="Which chart should this replace?" close={() => replace(undefined)}>
          {pair.map((c, i) => (
            <button
              key={i === 0 ? 'A' : 'B'}
              type="button"
              className="text-btn wide"
              onClick={() => assign(replacement, i)}
            >
              Replace {slotLabel(c, i)}
            </button>
          ))}
        </Modal>
      )}
      {matches.slice(0, limit).map(({ item, index, hits }) => (
        <article key={item.id ?? item.person?.id ?? item.birth.name} aria-label={label(item, index)}>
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
              aria-pressed={pair.some((c) => sameChoice(c, choice(item)))}
              onClick={() => toggle(item)}
            >
              {pair.some((c) => sameChoice(c, choice(item))) ? 'Remove from pair' : 'Add to pair'}
            </button>
          </div>
          {!hidden && <small>{describeBirth(item.birth)}</small>}
          {!hidden && item.person && <Evidence person={item.person} />}
          {item.person && q.body === 'Any' && q.role === 'Any' && q.star === 'Any' && q.pada === 'Any' ? (
            <details>
              <summary>
                {q.division} Moon · {hits.find((h) => h.planet === 'Moon')?.star.name} · All placements
              </summary>
              <Placements hits={hits} />
            </details>
          ) : (
            <Placements hits={hits} />
          )}
        </article>
      ))}
      {matches.length > limit && (
        <button type="button" className="text-btn" onClick={() => update({ ...study, limit: limit + 10 })}>
          Show more matches
        </button>
      )}
    </section>
  );
}

function Placements({ hits }: { hits: ReturnType<typeof matchingPlacements> }) {
  return (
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
  );
}
