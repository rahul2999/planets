import { useEffect, useState } from 'react';
import { ButtonRow } from '../../components/ButtonRow';
import {
  loadCatalogue,
  cataloguePath,
  matchesPerson,
  publicBirth,
  stages,
  type Catalogue,
  type Person,
} from './catalogue';
import type { Birth } from '../birth/birth';

export function useCatalogue(active: boolean) {
  const [catalogue, store] = useState<Catalogue>();
  const [error, fail] = useState(false);
  useEffect(() => {
    if (!active || catalogue || error) return;
    const controller = new AbortController();
    loadCatalogue(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) store(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [active, catalogue, error]);
  const pending = error ? (
    <p role="alert">
      Public charts could not load.{' '}
      <button type="button" className="text-btn" onClick={() => fail(false)}>
        Try again
      </button>
    </p>
  ) : (
    <p role="status">Loading public charts…</p>
  );
  return { catalogue, pending };
}

export const publicFilters = { query: '', grade: 'All', stage: 'All' };
export type PublicFilters = typeof publicFilters;

export function filterPeople(records: Person[], f: PublicFilters) {
  return records.filter(
    (p) =>
      (f.stage === 'All' || p.status === f.stage) &&
      (f.grade === 'All' || p.grade === f.grade) &&
      matchesPerson(p, f.query),
  );
}

export function PublicControls({
  catalogue,
  filters,
  update,
  hidden,
}: {
  catalogue: Catalogue;
  filters: PublicFilters;
  update: (f: PublicFilters) => void;
  hidden: boolean;
}) {
  return (
    <div className="public-controls">
      <label>
        Search public charts
        <input
          type="search"
          autoComplete="off"
          placeholder="Name, alias, occupation, city or year"
          value={filters.query}
          onChange={(e) => update({ ...filters, query: e.target.value })}
        />
      </label>
      <ButtonRow
        caption
        label="Birth grade"
        items={['All', 'AA', 'A']}
        value={filters.grade}
        set={(grade) => update({ ...filters, grade })}
      />
      <ButtonRow
        caption
        label="Review status"
        items={['All', ...stages]}
        value={filters.stage}
        set={(stage) => update({ ...filters, stage })}
      />
      <details>
        <summary>How to read grades and reviews</summary>
        <p>
          Planets grades the birth evidence. A is a family or household account. AA is a civil birth record or
          delivery record. Both can contain rounded times.
        </p>
        {stages.map((stage) => (
          <p key={stage}>
            <strong>{stage}</strong> · {catalogue.reviews[stage]}
          </p>
        ))}
        <p>
          Check the evidence before using a placement. New records remain searchable while we check them.
          Approximate times can change houses and divisional results. The collection favours European
          scientists and does not represent the general population.
        </p>
        <p>
          {catalogue.credit} ·{' '}
          <a href={catalogue.licenseUrl} target="_blank" rel="noreferrer">
            {catalogue.license}
          </a>
        </p>
      </details>
      {!hidden && (
        <details>
          <summary>Analyse with ChatGPT</summary>
          <p>
            Download placements for the whole collection or export the current matches below. Attach the file
            to a chat and try this prompt.
          </p>
          <blockquote>
            Count distinct people by D1 Moon Nakshatra. Show counts, percentages and the total. Repeat for
            recorded birth times only. Explain which patterns change and how this sample limits the findings.
          </blockquote>
          <p>
            The export uses Lahiri, mean nodes and whole signs. It includes D1, D9 and any selected division.
            It excludes people awaiting review. No search text, saved charts or practice charts are shared.
          </p>
          <div className="row public-files">
            <a href={cataloguePath} download>
              Public charts JSON
            </a>
            <a href="./research/placements.json" download>
              Placements JSON
            </a>
          </div>
        </details>
      )}
      <small>
        Revision {catalogue.revision} · {catalogue.records.length} public charts ·{' '}
        {catalogue.records.filter((p) => p.status === 'New').length} awaiting review
      </small>
    </div>
  );
}

function sources(urls: string[]) {
  return urls.map((url, i) => (
    <a key={url} target="_blank" rel="noreferrer" href={url}>
      {i + 1} · {new URL(url).hostname.replace(/^www\./, '')}
    </a>
  ));
}

export function Evidence({ person: p }: { person: Person }) {
  const b = p.birth,
    d = p.death;
  return (
    <>
      <div className="public-meta">
        <strong>{p.grade}</strong>
        <span>
          {p.status === 'New' ? '○' : p.status === 'Reviewed' ? '◐' : '✓'} {p.status}
        </span>
        <span>{b.precision} time</span>
        <span>{p.fields.join(' · ')}</span>
      </div>
      <details className="evidence">
        <summary>Life dates and sources</summary>
        {p.aliases.length > 0 && <p>Also known as {p.aliases.join(' · ')}</p>}
        <p>
          <strong>Birth</strong> · {b.date} {b.time} · {b.precision} · {b.city}, {b.country}
          <br />
          {b.zone} · {b.lat}°, {b.lon}°<br />
          {p.review.clock === 'Civil' ? b.utc : 'UTC unconfirmed'} · {b.evidence}
        </p>
        <div>{sources(b.sources)}</div>
        <p>
          <strong>Death</strong> · {d.date} · {d.time ? d.time + ' ' + d.zone : 'Time unconfirmed'}
          {d.place && ' · ' + d.place}
        </p>
        {d.registry && (
          <small>
            INSEE · file {d.registry.file} · town {d.registry.municipalityCode} · record {d.registry.record}
          </small>
        )}
        <div>{sources(d.sources)}</div>
        {p.note && <p>{p.note}</p>}
        <p>
          {p.review.kind} · {p.review.date} ·{' '}
          {p.review.clock === 'Civil' ? 'Civil time' : 'Clock under review'}
        </p>
        {p.review.alternativeTimes?.map((t) => (
          <p key={t.time + t.source}>
            Other reported time · {t.time} {sources([t.source])}
          </p>
        ))}
        <small>Public ID · {p.id}</small>
      </details>
    </>
  );
}

export function PublicPicker({ choose, excluded }: { choose: (b: Birth) => void; excluded?: Birth }) {
  const { catalogue, pending } = useCatalogue(true);
  const [query, set] = useState('');
  const [limit, more] = useState(10);
  if (!catalogue) return pending;
  const matches = catalogue.records.filter((p) => p.status !== 'New' && matchesPerson(p, query));
  return (
    <>
      <label>
        Search public charts
        <input
          type="search"
          value={query}
          onChange={(e) => {
            set(e.target.value);
            more(10);
          }}
        />
      </label>
      <p role="status">{matches.length} public charts · see Research for sources</p>
      <div className="choices comparison-list">
        {matches.slice(0, limit).map((p) => {
          const birth = publicBirth(p);
          return (
            <button
              key={p.id}
              type="button"
              disabled={excluded?.name === birth.name && excluded.date === birth.date}
              onClick={() => choose(birth)}
            >
              <span>
                {p.name}
                <small>
                  {p.grade} · {p.status} · {birth.date} · {p.birth.city}
                </small>
              </span>
            </button>
          );
        })}
        {matches.length > limit && (
          <button type="button" className="text-btn" onClick={() => more(limit + 10)}>
            Show more
          </button>
        )}
      </div>
    </>
  );
}
