import { useState } from 'react';
import { practiceNote, traditions } from '../../astrology/practice';
import type { Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';

export default function Practice({ data }: { data: Sky }) {
  const [topic, set] = useState<(typeof traditions)[number]>('Nakshatras');
  const note = practiceNote(data, topic, Date.now());
  return (
    <section className="panel report">
      <h2>Practice notes</h2>
      <p>
        Optional cultural readings. Traditions vary. These notes neither predict outcomes nor prescribe
        remedies.
      </p>
      <ButtonRow label="Practice topic" items={traditions} value={topic} set={set} />
      <div aria-live="polite">
        <h3>{note.fact}</h3>
        <p>{note.text}</p>
        <p>
          <strong>Source</strong> · <cite>{note.source}</cite>
        </p>
      </div>
    </section>
  );
}
