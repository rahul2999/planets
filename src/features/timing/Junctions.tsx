import { useState } from 'react';
import { junctions, type Period } from '../../astrology/timing';
import { inRange } from '../../astrology/events';
import { mansion, planets, position, sky, type Sky } from '../../astrology/sky';
import { instant } from '../../locations/time';
import { ButtonRow } from '../../components/ButtonRow';
import { Grid } from '../reports/ReportSections';

export function Junctions({
  birth,
  list,
  zone,
  at,
  inspect,
}: {
  birth: Sky;
  list: Period[];
  zone: string;
  at: number;
  inspect: (at: number, name: string) => void;
}) {
  const [selected, select] = useState<number>();
  const [filter, choose] = useState('All changes');
  const [side, setSide] = useState('After');
  const changes = junctions(list, birth.at).filter(
    (r) => inRange(r.at - 1000) && inRange(r.at) && (filter === 'All changes' || r.major),
  );
  const next = changes.findIndex((r) => r.at >= (selected ?? at));
  const i = next < 0 ? changes.length - 1 : next;
  const change = changes[i];
  if (!change) return <p>No junction in the available chart years.</p>;
  const t = side === 'After' ? change.at : change.at - 1000;
  const live = sky(t, birth.site, birth.settings);
  const lord = (index: number) => planets[index] + ' · ' + mansion(birth.longitudes[index]).name;
  const pair = side === 'After' ? change.after : change.before;
  return (
    <>
      <ButtonRow
        label="Junction type"
        items={['All changes', 'Major changes']}
        value={filter}
        set={(v) => {
          choose(v);
          select(undefined);
        }}
      />
      <div className="row">
        <button type="button" className="text-btn" disabled={!i} onClick={() => select(changes[i - 1].at)}>
          Previous change
        </button>
        <button type="button" className="text-btn" onClick={() => select(undefined)}>
          Near selected date
        </button>
        <button
          type="button"
          className="text-btn"
          disabled={i === changes.length - 1}
          onClick={() => select(changes[i + 1].at)}
        >
          Next change
        </button>
      </div>
      <p role="status">
        {change.major ? 'Both periods change' : 'Antardasha changes'} · {instant(change.at, zone)} · {zone}
      </p>
      <Grid
        title="Lords and birth stars"
        headers={['Period', 'Outgoing', 'Incoming']}
        rows={[
          ['Mahadasha', lord(change.before.major), lord(change.after.major)],
          ['Antardasha', lord(change.before.sub), lord(change.after.sub)],
        ]}
      />
      <ButtonRow label="Junction side" items={['Before', 'After']} value={side} set={setSide} />
      <p>
        {planets[pair.major]} / {planets[pair.sub]} · {instant(t, zone)} · {zone}. Times bracket the change by
        one second.
      </p>
      <button type="button" className="text-btn" onClick={() => inspect(t, side + ' period change')}>
        Open this transit chart
      </button>
      <Grid
        title="Transits at the junction"
        headers={['Planet', 'Position', 'Transit star', 'Pada']}
        rows={live.longitudes.map((x, j) => [
          planets[j],
          position(x),
          mansion(x).name,
          String(mansion(x).pada),
        ])}
      />
    </>
  );
}
