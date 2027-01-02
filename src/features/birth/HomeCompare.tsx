import { PublicPicker } from '../research/PublicCharts';
import { useState } from 'react';
import { ArrowRight, Search, Plus, ChevronRight } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { BirthForm } from './Home';
import { blank, describeBirth, type Birth } from './birth';
import type { RecordEntry } from '../library/library';
import {
  sameChoice,
  comparisonTime,
  selectedBirth,
  type ChartChoice,
  type HomePair,
} from '../reading/comparison';

const slots = ['First chart', 'Second chart'] as const;

type LibraryProps = { entries: RecordEntry[]; hidden: boolean };

function Picker({
  entries,
  hidden,
  slot,
  current,
  excluded,
  choose,
  close,
}: LibraryProps & {
  slot: 0 | 1;
  current: ChartChoice | null;
  excluded: ChartChoice | null;
  choose: (choice: ChartChoice) => void;
  close: () => void;
}) {
  const [query, search] = useState('');
  const [limit, show] = useState(8);
  const [draft, edit] = useState<Birth>(current && 'birth' in current && !hidden ? current.birth : blank);
  const [publicList, browse] = useState(false);
  const [manual, enter] = useState(entries.length === 0 || (!!current && 'birth' in current && !hidden));
  const [error, warn] = useState('');
  const term = query.trim().toLowerCase();
  const matches = entries
    .map(({ id, birth }, i) => ({
      id,
      birth,
      label: hidden ? 'Chart ' + (i + 1) : birth.name || 'Birth chart',
    }))
    .filter(({ label, birth }) =>
      (hidden ? label : [label, birth.place, birth.date, birth.tags, birth.folder].join(' '))
        .toLowerCase()
        .includes(term),
    );
  return (
    <Modal title={slots[slot]} close={close}>
      <fieldset className="segments" aria-label="Chart source">
        {entries.length > 0 && (
          <button
            type="button"
            aria-pressed={!publicList && !manual}
            onClick={() => {
              browse(false);
              enter(false);
            }}
          >
            Saved charts
          </button>
        )}
        <button
          type="button"
          aria-pressed={!publicList && manual}
          onClick={() => {
            browse(false);
            enter(true);
          }}
        >
          Enter birth
        </button>
        {!hidden && (
          <button type="button" aria-pressed={publicList} onClick={() => browse(true)}>
            Public charts
          </button>
        )}
      </fieldset>
      {publicList && !hidden ? (
        <PublicPicker excluded={selectedBirth(excluded, entries)} choose={(birth) => choose({ birth })} />
      ) : manual ? (
        <div className="comparison-entry">
          <p>Use these details without saving them to your library.</p>
          <BirthForm
            compare
            submitLabel={slot === 0 ? 'Use first chart' : 'Use second chart'}
            birth={draft}
            update={edit}
            preview={(birth) => {
              if (birth) choose({ birth });
            }}
          />
        </div>
      ) : (
        <>
          <label>
            Search saved charts
            <span className="search">
              <Search />
              <input
                type="search"
                autoComplete="off"
                placeholder={hidden ? 'Chart number' : 'Name, city, date or tag'}
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  show(8);
                  warn('');
                }}
              />
            </span>
          </label>
          {error && <p role="alert">{error}</p>}
          {matches.length === 0 && (
            <p role="status">No matching charts. Try another search or enter a birth.</p>
          )}
          <div className="choices comparison-list">
            {matches.slice(0, limit).map(({ id, birth, label }) => {
              const taken = excluded && 'id' in excluded && excluded.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!!taken}
                  onClick={() => {
                    if (comparisonTime(birth) === undefined) {
                      warn(
                        'This chart needs one birth time and a confirmed place. Choose another chart or enter the birth details.',
                      );
                      return;
                    }
                    choose({ id });
                  }}
                >
                  <span>
                    {label}
                    {!hidden && <small>{describeBirth(birth)}</small>}
                    {taken && <small>Already selected</small>}
                  </span>
                  <ChevronRight />
                </button>
              );
            })}
            {limit < matches.length && (
              <button type="button" className="text-btn" onClick={() => show(limit + 8)}>
                Show more
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

export function HomeCompare({
  entries,
  hidden,
  pair,
  setPair,
  open,
  current,
  notice,
}: LibraryProps & {
  pair: HomePair;
  setPair: (pair: HomePair) => void;
  open: () => void;
  current: ChartChoice | null;
  notice: string;
}) {
  const [slot, pick] = useState<0 | 1 | null>(null);
  const [first, second] = pair.map((choice) => selectedBirth(choice, entries));
  const available = !first ? 0 : !second ? 1 : -1;
  const valid =
    first && second && comparisonTime(first) !== undefined && comparisonTime(second) !== undefined;
  return (
    <section tabIndex={-1} className="panel home-compare" aria-labelledby="compare-title">
      <div className="row">
        <h2 id="compare-title">Compare charts</h2>
        {(pair[0] || pair[1]) && (
          <button type="button" className="text-btn" onClick={() => setPair([null, null])}>
            Clear pair
          </button>
        )}
      </div>
      {notice && !valid && <p role="status">{notice}</p>}
      {!valid && <p>Choose a saved chart or enter a birth for each person.</p>}
      {current && available >= 0 && !pair.some((c) => sameChoice(c, current)) && (
        <button
          className="text-btn"
          type="button"
          onClick={() => setPair(available === 0 ? [current, pair[1]] : [pair[0], current])}
        >
          Use open chart
          {!hidden && selectedBirth(current, entries)?.name && ' · ' + selectedBirth(current, entries)?.name}
        </button>
      )}
      <div className="compare-slots">
        {slots.map((label, i) => {
          const birth = i === 0 ? first : second;
          const choice = pair[i];
          return (
            <button key={label} type="button" onClick={() => pick(i === 0 ? 0 : 1)}>
              <span>
                {label} {birth ? <ChevronRight /> : <Plus />}
              </span>
              {birth ? (
                <>
                  <strong>
                    {hidden
                      ? choice && 'id' in choice
                        ? 'Chart ' + (entries.findIndex((e) => e.id === choice.id) + 1)
                        : 'Entered birth'
                      : birth.name || 'Birth chart'}
                  </strong>
                  {!hidden && <small>{describeBirth(birth)}</small>}
                </>
              ) : (
                <small>{entries.length ? 'Search or enter' : 'Enter birth'}</small>
              )}
            </button>
          );
        })}
      </div>
      {first && second && !valid && (
        <p role="alert">Choose two charts with a single time and a confirmed location.</p>
      )}
      <button type="button" className="primary wide" disabled={!valid} onClick={open}>
        Compare charts <ArrowRight />
      </button>
      {slot !== null && (
        <Picker
          entries={entries}
          hidden={hidden}
          slot={slot}
          current={pair[slot]}
          excluded={pair[1 - slot]}
          close={() => pick(null)}
          choose={(choice) => {
            setPair(slot === 0 ? [choice, pair[1]] : [pair[0], choice]);
            pick(null);
          }}
        />
      )}
    </section>
  );
}
