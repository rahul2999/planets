import { useState } from 'react';
import { guidance, topics, type Topic } from '../../astrology/guidance';
import { degrees, type Sky } from '../../astrology/sky';
import { ButtonRow } from '../../components/ButtonRow';
import { houseThemes } from './houseThemes';

const context = {
  Rahu: 'Read Rahu as a symbol of appetite. Compare the areas of life it draws attention to.',
  Ketu: 'Read Ketu as a symbol of detachment. Compare where letting go might be a theme.',
  Atmakaraka:
    'The planet with the highest within-sign arc signifies the self. Track that same planet into D9.',
  Cancellations:
    'For Neecha Bhanga, either ruler in house 1, 4, 7 or 10 from Lagna or Moon qualifies. This can temper a reading of debility without guaranteeing a result.',
};

function Evidence({ s, id, topic, eight }: { s: Sky; id: 'D1' | 'D9'; topic: Topic; eight: boolean }) {
  const { facts, placements, ak } = guidance(s, id, topic, eight);
  const body = topic === 'Rahu' ? 7 : topic === 'Ketu' ? 8 : ak.i;
  return (
    <section>
      <h3>{id === 'D1' ? 'D1 · Birth chart' : 'D9 · Navamsha'}</h3>
      {topic === 'Atmakaraka' && id === 'D1' && (
        <p>
          {ak.planet} · {degrees(ak.arc)} {ak.tied ? '· Exact tie, first in planet order shown.' : ''}
        </p>
      )}
      {topic !== 'Cancellations' && <p>{houseThemes[placements[body].house - 1]}</p>}
      {facts.map((f) => (
        <details key={f.title}>
          <summary>
            <strong>{f.title}</strong>
            <span>{f.text}</span>
          </summary>
          <ul>
            {f.placements.map((i) => {
              const v = placements[i === -1 ? placements.length - 1 : i];
              return (
                <li key={i}>
                  <b>{v.name}</b> · {v.position} · H{v.house} · {v.star.name} {v.star.pada}
                  {v.dignity && ' · ' + v.dignity}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </section>
  );
}

export function Guided({ s, eight, setEight }: { s: Sky; eight: boolean; setEight: (n: boolean) => void }) {
  const [open, show] = useState(false);
  const [topic, choose] = useState<Topic>('Rahu');
  return (
    <details className="panel report guided" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>Guided readings · D1 and D9</summary>
      {open && (
        <>
          <ButtonRow label="Reading topic" items={topics} value={topic} set={choose} />
          {topic === 'Atmakaraka' && (
            <>
              <ButtonRow
                label="Karaka scheme"
                items={['7 bodies', '8 bodies']}
                value={eight ? '8 bodies' : '7 bodies'}
                set={(v) => setEight(v === '8 bodies')}
              />
              {eight && <p>Rahu’s arc counts backwards from 30°.</p>}
            </>
          )}
          <p>{context[topic]}</p>
          <p>
            Open a statement for its placements. Houses start at each chart’s Lagna. D9 applies the rules as a
            symbolic comparison.
          </p>
          <div className="guide-pair">
            {(['D1', 'D9'] as const).map((id) => (
              <Evidence key={id + topic + eight} id={id} s={s} topic={topic} eight={eight} />
            ))}
          </div>
        </>
      )}
    </details>
  );
}
