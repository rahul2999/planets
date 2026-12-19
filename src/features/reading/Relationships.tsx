import { useState } from 'react';
import { lords, planets, difference, type Sky } from '../../astrology/sky';
import { relative } from '../../astrology/analysis';
import { relationship } from '../../astrology/relationships';
import { moola } from '../../astrology/strength';
import { ScrollRegion } from '../../components/ScrollRegion';

export function Relationships({ data: s }: { data: Sky }) {
  const [i, pick] = useState(0);
  const p = relative(s);
  const chain = [i];
  for (let j = 0; j < 7; j++) {
    const next = lords[p[chain[j]]];
    const stop = chain.includes(next);
    chain.push(next);
    if (stop) break;
  }
  const v = s.longitudes[i],
    d = v % 30;
  const group = p[i] % 4;
  const markers = [
    moola(i, v) && 'Moolatrikona',
    Math.min(d, 30 - d) < 1 && 'Sandhi',
    [0, 120, 240].some((x) => Math.abs(difference(x, v)) < 0.8) && 'Gandanta',
    [
      [7, 9],
      [3, 5],
      [6, 8],
      [1, 3],
    ][group].includes(Math.floor(d * 0.3) + 1) && 'Pushkara Navamsha',
    Math.floor(d) + 1 === [21, 14, 24, 7][group] && 'Pushkara Bhaga',
    ...s.longitudes
      .slice(0, 7)
      .map(
        (x, j) => i >= 2 && j >= 2 && j !== i && Math.abs(difference(x, v)) < 1 && 'War with ' + planets[j],
      ),
  ].filter(Boolean);
  const role = lords[p[i]];
  const name = (v: number) => ['Great enemy', 'Enemy', 'Neutral', 'Friend', 'Great friend'][2 + v];
  return (
    <details>
      <summary>Friendship, special degrees and dispositor chain</summary>
      <label>
        Inspect planet
        <select value={i} onChange={(e) => pick(+e.target.value)}>
          {planets.slice(0, 7).map((v, j) => (
            <option key={v} value={j}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <p>
        {markers.join(' · ') || 'No special degree or war in this rule set.'}{' '}
        {role !== i ? name(relationship(s, i, role).compound) + ' sign.' : 'Own sign.'}
      </p>
      <p>Follow sign rulers until one repeats · {chain.map((j) => planets[j]).join(' → ')}</p>
      <ScrollRegion label="Planet friendships">
        <table>
          <thead>
            <tr>
              <th>Planet</th>
              <th>Natural</th>
              <th>Temporary</th>
              <th>Compound</th>
            </tr>
          </thead>
          <tbody>
            {planets.slice(0, 7).map((body, j) => {
              const r = relationship(s, i, j);
              return i === j ? null : (
                <tr key={body}>
                  <th scope="row">{body}</th>
                  <td>{name(r.permanent)}</td>
                  <td>{name(r.temporary)}</td>
                  <td>{name(r.compound)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        Natural ties follow the planet pair. Temporary friends occupy positions 2–4 or 10–12 from the chosen
        planet. Add both ratings for the compound relationship. Sandhi uses one degree, Gandanta the inner 48
        minutes at water and fire junctions. War uses less than one degree of longitude.
      </p>
    </details>
  );
}
