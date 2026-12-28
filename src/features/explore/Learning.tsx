import { Matrix } from './VargaStudy';
import { useState, useRef } from 'react';
import { amsa } from '../../astrology/amsa';
import { relative, signOf } from '../../astrology/analysis';
import { signs } from '../../astrology/chart';
import { mapping, project } from '../../astrology/customVarga';
import type { Division } from '../../astrology/divisions';
import { relationship } from '../../astrology/relationships';
import { planets, type Sky } from '../../astrology/sky';
import {
  dwadasa,
  lessons,
  pachaka,
  relations,
  seven,
  states,
  vargaScores,
  vulnerable,
  type Basis,
} from '../../astrology/study';
import { Grid } from '../reports/ReportSections';
import { Choice, Varga } from './Controls';

function Aids({ d, i }: { d: Sky; i: number }) {
  const [kind, pick] = useState<'compound' | 'permanent' | 'temporary'>('compound');
  const [view, change] = useState('Dignity');
  const p = relative(d);
  const guide = lessons(d, i);
  const targets = guide.map((r) =>
    view === 'Relationships'
      ? ''
      : view === 'Dignity'
        ? r.dignity
        : view === 'Drishti'
          ? [r.graha ? 'Graha' : '', r.rasi ? 'Rasi' : ''].filter(Boolean).join(' · ')
          : r.argala
            ? 'Argala'
            : r.block
              ? 'Virodha'
              : '',
  );
  const people = (h: number) =>
    planets.filter((_, k) => p[k] === guide.findIndex((r) => r.h === h)).join(', ') || '—';
  return (
    <>
      <h3>Learn with {seven[i]}</h3>
      <div className="fields">
        <Choice
          buttons
          label="Highlight"
          items={['Dignity', 'Drishti', 'Argala', 'Relationships']}
          value={view}
          set={change}
        />
        {view === 'Relationships' && (
          <Choice
            label="Relationship colors"
            items={['compound', 'permanent', 'temporary']}
            value={kind}
            set={pick}
          />
        )}
      </div>
      <div className="study-grid">
        {[11, 0, 1, 2, 10, 3, 9, 4, 8, 7, 6, 5].map((k) => (
          <div className={targets[k] ? 'lit' : ''} key={k}>
            <b>
              {signs[k].slice(0, 3)} {signOf(d.asc) === k ? '· As' : ''}
            </b>
            {p.map((x, j) => {
              if (x !== k) return null;
              const score =
                i === j || j >= 7 || view !== 'Relationships' ? null : relationship(d, i, j)[kind];
              return (
                <span
                  key={planets[j]}
                  className={
                    i === j
                      ? 'focus'
                      : score === null
                        ? ''
                        : score > 0
                          ? 'friend'
                          : score < 0
                            ? 'enemy'
                            : 'neutral'
                  }
                >
                  {planets[j].slice(0, 2)}
                  {score !== null && ' ' + relations[score + 2]}
                </span>
              );
            })}
            <small>{targets[k]}</small>
          </div>
        ))}
      </div>
      <p>
        {view === 'Relationships'
          ? 'Colors and labels show how the selected planet relates to each other classical planet.'
          : view === 'Drishti'
            ? 'Graha marks full planetary aspects. Rasi marks sign aspects.'
            : view === 'Dignity'
              ? 'Moolatrikona marks the sign containing the root interval.'
              : 'Each Virodha position can obstruct its paired Argala. Compare the occupants below.'}
      </p>
      {view === 'Argala' && (
        <Grid
          title="Argala pairs"
          headers={['From planet', 'Argala', 'Opposite', 'Virodha']}
          rows={[
            [2, 12],
            [4, 10],
            [11, 3],
            [5, 9],
          ].map(([a, b]) => [String(a), people(a), String(b), people(b)])}
        />
      )}
      <Grid
        title="Pachakadi"
        headers={['Role', 'Planet', 'From ' + seven[i], 'Target', 'Matches', 'Actual']}
        rows={pachaka(d, i)}
      />
      <Grid
        title="Marana Karaka Sthana"
        headers={['Planet', 'In MKS', 'Occupies', 'Owns', 'MKS house']}
        rows={vulnerable(d)}
      />
    </>
  );
}
export function Learning({ data: s }: { data: Sky }) {
  const focus = useRef<HTMLDivElement>(null);
  const [id, select] = useState<Division>('D1');
  const [planet, pick] = useState(seven[0]);
  const [basis, set] = useState<Basis>('compound');
  const [source, choose] = useState('Birth chart');
  const [scheme, setScheme] = useState('Shodasa');
  const i = seven.indexOf(planet),
    natal = source === 'Birth chart',
    d = project(s, mapping(id));
  const scores = seven.map((_, j) => vargaScores(s, j, basis, natal));
  const selected = scores[i].find((x) => x.name === scheme) ?? scores[i][3];
  return (
    <section className="panel report">
      <h2>Strengths & states</h2>
      <div className="fields">
        <Choice label="Study planet" value={planet} set={pick} items={seven} />
        <Varga label="Study division" value={id} set={select} />
        <Choice label="Relation type" value={basis} set={set} items={['compound', 'permanent']} />
        <Choice
          label="Take relationships from"
          value={source}
          set={choose}
          items={['Birth chart', 'Each division']}
        />
      </div>
      <Matrix
        data={s}
        basis={basis}
        natal={natal}
        scores={scores}
        inspect={(index, v) => {
          select(v);
          pick(seven[index]);
          setScheme('Shodasa');
          requestAnimationFrame(() => {
            focus.current?.focus();
            focus.current?.scrollIntoView({ block: 'center' });
          });
        }}
      />
      <div tabIndex={-1} ref={focus}>
        <Aids d={d} i={i} />
      </div>
      <Grid
        title={'Avasthas · ' + id}
        headers={['Planet', 'Age · D1', 'Sayanadi · D1', 'Alertness', 'Mood']}
        rows={states(s, d, basis, natal)}
      />
      <p>
        Age uses six-degree steps. Sayanadi uses the star, Navamsa, rising sign and completed ghatis since
        sunrise. Alertness and mood follow {id}.
      </p>
      <Grid
        title="Vimsopaka Bala · out of 20"
        headers={['Planet', 'Shad', 'Sapta', 'Dasa', 'Shodasa', 'Dwadasa ±12']}
        rows={scores.map((list, j) => [
          seven[j],
          ...list.map((x) => x.total.toFixed(2)),
          String(dwadasa(s, j).reduce<number>((a, b) => a + b, 0)),
        ])}
      />
      <p>
        Dwadasa is a separate Tajaka score. Each strong placement adds one and each weak placement subtracts
        one across D1 to D12.
      </p>
      <Grid
        title="Vaiseshikamsa"
        headers={['Planet', 'Shad', 'Sapta', 'Dasa', 'Shodasa']}
        rows={scores.map((list, j) => [seven[j], ...list.map((x) => x.count + ' · ' + x.title)])}
      />
      <p>Counts own, exalted and Moolatrikona placements. The titles start at two.</p>
      <Choice
        buttons
        label="Inspect weights"
        items={scores[i].map((x) => x.name)}
        set={setScheme}
        value={scheme}
      />
      <Grid
        title={planet + ' · ' + scheme + ' · ' + selected.total.toFixed(2)}
        headers={['Varga', 'Amsa ruler', 'Sign', 'Lord', 'Status', 'Points', 'Weight', 'Adds']}
        rows={selected.details.map((r) => [
          r.id,
          amsa(s.longitudes[i], r.id),
          signs[r.sign],
          planets[r.lord],
          r.label,
          String(r.points),
          String(r.weight),
          r.value.toFixed(3),
        ])}
      />
      <p>
        Each contribution equals the points for the sign lord relationship times the weight divided by 20. Own
        signs receive 20 points.
      </p>
      <Grid
        title="Amsa rulers"
        headers={['Varga', 'Lagna', ...planets]}
        rows={scores[i][3].details.map((r) => [r.id, ...[s.asc, ...s.longitudes].map((x) => amsa(x, r.id))])}
      />
    </section>
  );
}
