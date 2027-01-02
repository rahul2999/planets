import { SkyTransit } from '../timing/SkyTransit';
import { TimeSteps } from '../../components/TimeSteps';
import { BinaryChoice } from '../../components/BinaryChoice';
import { Modal } from '../../components/Modal';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, Plus, Orbit } from 'lucide-react';
import { blank, precisions, validBirth, type Birth } from './birth';
import { clockValue } from './entry';
import { Location } from './Location';
import { birthWindow, validPlace } from '../../locations/time';
import { useAtlas } from '../../locations/useAtlas';
import type { SkyLocation } from '../../locations/useSkyLocation';
import { Day } from '../panchang/Day';

const Historical = lazy(() => import('../explore/Historical'));
interface HomeProps {
  birth: Birth;
  update: (data: Birth) => void;
  preview: (data: Birth | null) => void;
  children: ReactNode;
}

export function Home({
  birth,
  update,
  preview,
  children,
  location,
  comparison,
}: HomeProps & { location: SkyLocation; comparison: ReactNode }) {
  const [transits, showTransits] = useState(false);
  const [revision, reset] = useState(0);
  const [history, showHistory] = useState(false);
  return (
    <main className="home" tabIndex={-1}>
      <section className="panel composer">
        <button
          type="button"
          className="home-transit"
          disabled={location.restoring}
          onClick={() => showTransits(true)}
        >
          <Orbit />
          Quick transits
        </button>
        {transits && (
          <Modal title="Quick transits" close={() => showTransits(false)}>
            <SkyTransit location={location} key={location.place.zone} />
          </Modal>
        )}
        <div className="row">
          <h1>New birth chart</h1>
          <button
            type="button"
            className="text-btn"
            title="Clear birth form"
            onClick={() => {
              update(blank);
              reset((r) => r + 1);
            }}
          >
            Clear
          </button>
        </div>
        <BirthForm
          key={revision}
          birth={birth}
          update={update}
          preview={preview}
          history={() => showHistory(true)}
        />
        {history && (
          <Modal title="Historical chart" close={() => showHistory(false)}>
            <div className="explore">
              <Suspense fallback={<p>Loading chart…</p>}>
                <Historical site={birth.site} settings={birth.settings} />
              </Suspense>
            </div>
          </Modal>
        )}
        <button
          type="button"
          className="text-btn wide"
          disabled={location.restoring}
          onClick={() => preview(null)}
        >
          <Orbit />
          Sky snapshot · {location.restoring ? 'Loading city…' : location.place.name.split(',')[0]}
        </button>
      </section>
      <div className="side">
        {comparison}
        <Day location={location} preview={() => preview(null)} />
        {children}
      </div>
    </main>
  );
}

export function BirthForm({
  birth,
  update,
  preview,
  history,
  compare = false,
  submitLabel,
  editActions,
}: Omit<HomeProps, 'children' | 'preview'> & {
  preview: (birth: Birth, temporary: boolean) => void;
  compare?: boolean;
  submitLabel?: string;
  history?: () => void;
  editActions?: ReactNode;
}) {
  const atlas = useAtlas(!!birth.place && !birth.site);
  const [repeated, setRepeated] = useState(false);
  const [error, setError] = useState('');
  const [preferred, remember] = useState<number>();
  const change = (patch: Partial<Birth>) => {
    if ('date' in patch) remember(undefined);
    const reset =
      'site' in patch || 'date' in patch || 'time' in patch || 'precision' in patch || 'end' in patch;
    if (reset) setRepeated(false);
    update({ ...birth, ...(reset && { fold: undefined }), ...patch });
    setError('');
  };
  const [typed, type] = useState(false);
  const clock = (key: 'time' | 'end', label: string) =>
    typed ? (
      <label>
        {label}
        <input
          required
          type="text"
          placeholder="5:30 pm or 17:30"
          defaultValue={birth[key]}
          onChange={(e) => {
            const value = clockValue(e.target.value);
            e.target.setCustomValidity(
              value ? '' : 'Enter a time like 5:30 pm or 17:30. Seconds are optional.',
            );
            change({ [key]: value });
          }}
        />
      </label>
    ) : (
      <label>
        {label}
        <input
          type="time"
          step="1"
          required
          value={birth[key]}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = {
          ...birth,
          name: birth.name.trim(),
          place: birth.place.trim(),
          time: birth.precision === 'Unknown' ? '' : birth.time,
          end: birth.precision === 'Time range' ? birth.end : '',
        };
        if (!data.site && atlas) {
          const exact = atlas
            .search(data.place)
            .filter((p) =>
              [p.name, p.name.split(',')[0]].some((x) => x.toLowerCase() === data.place.toLowerCase()),
            );
          data.site = exact.length === 1 ? exact[0] : atlas.byName(data.place);
        }
        if (!validPlace(data.site)) {
          setError('Choose a birthplace from the list or enter coordinates and a valid time zone.');
          return;
        }
        data.place = data.site.name;
        if (!validBirth(data)) {
          setError('Check the date, place and time. A range must end later on the same day.');
          return;
        }
        try {
          const interval = birthWindow(data, data.site);
          if (compare && interval.start !== interval.end)
            throw Error(
              'Choose a single time for a comparison. A range may include different stars and houses.',
            );
          update(data);
          const button = (event.nativeEvent as SubmitEvent).submitter;
          preview(data, button instanceof HTMLButtonElement && button.value === 'temporary');
        } catch (error) {
          const message = (error as Error).message;
          setRepeated(message.includes('twice'));
          setError(message);
        }
      }}
    >
      <label className="birth-name">
        Name
        <input
          type="text"
          placeholder="Optional"
          maxLength={80}
          value={birth.name}
          onChange={(e) => change({ name: e.target.value })}
        />
      </label>
      <div className="fields">
        <label>
          Birth date
          <input
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            required
            value={birth.date}
            onChange={(e) => change({ date: e.target.value })}
          />
        </label>
        {birth.precision !== 'Unknown' &&
          clock('time', birth.precision === 'Time range' ? 'Start time' : 'Birth time')}
        {birth.precision === 'Time range' && clock('end', 'End time')}
      </div>
      <TimeSteps
        compact
        value={{ date: birth.date, time: birth.time, preferred }}
        dateOnly={typed || birth.precision === 'Unknown' || birth.precision === 'Time range'}
        pick={({ date, time, preferred }) => {
          change({ date, time });
          remember(preferred);
        }}
      />
      <label className="precision">
        Time accuracy
        <span>
          <select
            value={birth.precision}
            onChange={(e) => change({ precision: e.target.value as Birth['precision'] })}
          >
            {precisions.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <ChevronDown />
        </span>
      </label>
      <Location birth={birth} change={change} />
      {(repeated || birth.fold) && (
        <label>
          Repeated clock time
          <select
            required
            value={birth.fold ?? ''}
            onChange={(e) => change({ fold: e.target.value as Birth['fold'] })}
          >
            <option value="">Choose an occurrence</option>
            <option value="first">First</option>
            <option value="second">Second</option>
          </select>
        </label>
      )}
      <details className="optional">
        <summary>
          <Plus />
          Optional details
        </summary>
        <BinaryChoice value={typed} set={type}>
          Type a 12- or 24-hour time
        </BinaryChoice>
        <label>
          Notes
          <textarea
            rows={3}
            maxLength={2000}
            value={birth.notes}
            onChange={(e) => change({ notes: e.target.value })}
          />
        </label>
        {history && (
          <button type="button" className="text-btn" onClick={history}>
            Julian and historical dates
          </button>
        )}
      </details>
      {error && <p role="alert">{error}</p>}
      {editActions ?? (
        <button type="submit" className="primary wide">
          {submitLabel ?? (compare ? 'Compare without saving' : 'Calculate chart')} <ArrowRight />
        </button>
      )}
      <p className="caption">
        {birth.settings?.zodiac ?? 'Lahiri'} · {birth.settings?.houses ?? 'Whole sign'} houses · 1900–2100
      </p>
    </form>
  );
}
