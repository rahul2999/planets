import { bindus, combinations, conditions } from '../../astrology/analysis';
import { planets, type Sky } from '../../astrology/sky';

export function Study({ data }: {data: Sky}) {
  const rows = conditions(data);
  const results = combinations(data);
  const matrix = bindus(data);
  return <section className="panel report">
    <h2>Planetary relationships</h2>
    <p>Open a planet for whole-sign aspects, conjunctions and strength components.</p>
    {rows.map(row => <details key={row.name}>
      <summary><span>{row.name} · H{row.house}</span><span>{row.dignity}</span></summary>
      <dl>
        <div><dt>Aspects to houses</dt><dd>{row.aspects.join(', ')}</dd></div>
        <div><dt>Aspected by</dt><dd>{rows.filter(r => r.aspects.includes(row.house)).map(r => r.name).join(', ') || 'None'}</dd></div>
        <div><dt>Same sign</dt><dd>{row.conjunction.join(', ') || 'None'}</dd></div>
        <div><dt>Same sign in D9</dt><dd>{row.vargottama ? 'Yes · Vargottama' : 'No'}</dd></div>
        <div><dt>Combust</dt><dd>{row.combust ? 'Yes' : 'No'}</dd></div>
        <div><dt>Uchcha Bala</dt><dd>{row.uccha.toFixed(2)} / 60</dd></div>
        <div><dt>Naisargika Bala</dt><dd>{row.natural.toFixed(2)} / 60</dd></div>
      </dl>
      <p>Uchcha measures distance from deep debilitation. Naisargika is a fixed natural strength. These are partial measures only.</p>
    </details>)}
    <h3>Yogas and Doshas</h3>
    <p>These are basic traditional tests. Schools differ on exceptions and cancellations. A match does not predict an outcome.</p>
    {[true,false].map(hit => <details key={String(hit)} open={hit}>
      <summary>{hit ? 'Matched' : 'Unmatched'} ({results.filter(r => r[1] === hit).length})</summary>
      {results.filter(r => r[1] === hit).map(([name,,rule]) => <p key={name}><strong>{name}</strong> · {rule}</p>)}
    </details>)}
    <h3>Ashtakavarga</h3>
    <p>Unreduced sign totals across the seven classical planets. Select a sign to see each planet’s points and contributors.</p>
    {matrix.map(row => <details key={row.sign}>
      <summary>{row.sign} · {row.total} points</summary>
      <dl>{row.points.map((sources,i) => <div key={i}><dt>{planets[i]} · {sources.length}</dt>
        <dd>{sources.join(', ') || '—'}</dd></div>)}</dl>
    </details>)}
  </section>;
}
