import { BinaryChoice } from '../../components/BinaryChoice';
import { ButtonRow } from '../../components/ButtonRow';
import { useReference, FirstHouse } from './References';
import { readFrom } from './reference';
import { useMemo } from 'react';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import { exportGraphic } from '../../downloads/graphic';
import { useViewOption } from '../../app/chartReload';
import { house } from '../../astrology/analysis';
import { dasha } from '../../astrology/timing';
import { StarPair } from './StarPair';
import { chartFor, chartNakshatras, methods } from '../../astrology/varga';
import { displayPositions, lords, mansion, planets, type Sky } from '../../astrology/sky';
import { useNames, useChartDisplay } from './names';
import { Kundli } from './Kundli';
import { Positions, Wheel } from './Wheel';
import { styles, type View } from './layout';

export function ChartCard({
  item,
  update,
  replace,
  natal,
  selection,
  choose,
}: {
  natal: Sky;
  selection: number;
  choose: (index: number) => void;
  item: View;
  update: (patch: Partial<View>) => void;
  replace: () => void;
}) {
  const { division, collapsed, style, symbols } = item;
  const labels = useNames();
  const [, divisionForYoga] = useViewOption('yogaDivision', 'D1');
  const [, go] = useViewOption('destination', { tab: 'Charts' });
  const points = displayPositions(natal, useChartDisplay().outer);
  const original = useMemo(() => chartFor(points, division), [points, division]);
  const reference = useReference(division, original.ascendant);
  const view = readFrom(original, reference.value);
  const { bodies, ascendant, firstHouse = ascendant } = view;
  const shifted = firstHouse !== ascendant;
  const selected = bodies[selection];
  const stars = useMemo(() => chartNakshatras(points, division), [points, division]);
  const star = stars.bodies[selection];
  const birthStar = mansion(points.longitudes[selection]);
  const targets = (i: number) =>
    i > 6
      ? []
      : [7, ...(i === 2 ? [4, 8] : i === 4 ? [5, 9] : i === 6 ? [3, 10] : [])].map(
          (n) => ((bodies[i].house + n - 2) % 12) + 1,
        );
  const names = (items: typeof bodies) => items.map((b) => labels.planet(b.name)).join(', ') || 'None';
  const periods = dasha(natal.at, natal.longitudes[1], natal.settings.year).filter(
    (p) => p.lord === selection,
  );
  const chart = {
    ...view,
    selected,
    onReference: reference.set,
    onSelect: (body: typeof selected) => choose(bodies.indexOf(body)),
  };
  return (
    <article
      className="chart panel"
      id={'view-' + division}
      tabIndex={-1}
      aria-label={labels.title(division)}
    >
      <div className="row">
        <h2>
          <button type="button" className="chart-name" title="Replace chart" onClick={replace}>
            <span>{division}</span> {labels.division(division)}
            <span className="sr-only"> · Replace chart</span>
            <ChevronDown />
          </button>
        </h2>
        {!collapsed && style !== 'Table' && (
          <button
            type="button"
            className="icon"
            title="Download SVG"
            aria-label={'Download ' + division + ' SVG'}
            onClick={() => {
              const svg = document.querySelector<SVGSVGElement>('#view-' + division + ' .chart-body svg');
              if (svg) exportGraphic(svg, division);
            }}
          >
            <Download />
          </button>
        )}
        {!collapsed && style.includes('Indian') && (
          <button
            type="button"
            className="icon symbol-switch"
            aria-label={symbols ? 'Use letters' : 'Use symbols'}
            aria-pressed={symbols}
            onClick={() => update({ symbols: !symbols })}
          >
            {symbols ? 'Ab' : '☉︎'}
          </button>
        )}
        <button
          type="button"
          className="icon"
          aria-label={(collapsed ? 'Expand ' : 'Collapse ') + division}
          aria-expanded={!collapsed}
          onClick={() => update({ collapsed: !collapsed })}
        >
          {collapsed ? <ChevronDown /> : <ChevronUp />}
        </button>
      </div>
      {collapsed && <StarPair stars={stars} division={division} />}
      {!collapsed && (
        <div className={style !== 'Table' ? 'chart-grid' : undefined}>
          <ButtonRow
            className="card-options"
            label={division + ' display options'}
            items={styles}
            value={style}
            set={(option) => update({ style: option })}
            accessible={(x) => x}
            display={(x) => (x.endsWith('Irregular') ? 'Irregular' : x.split(' ')[0])}
          />
          <div className="chart-body">
            <StarPair stars={stars} division={division} />
            {shifted && (
              <p className="reference-note" role="status">
                H1 · {labels.sign(firstHouse)} · Ascendant · {labels.sign(ascendant)} (H
                {house(ascendant, firstHouse)})
              </p>
            )}
            {style === 'Wheel' ? (
              <Wheel {...chart} />
            ) : (
              style !== 'Table' && (
                <Kundli
                  {...chart}
                  east={style === 'East Indian'}
                  south={style.startsWith('South')}
                  irregular={style.endsWith('Irregular')}
                  symbols={symbols}
                  lines={item.lines ? targets(selection) : undefined}
                  names={item.names}
                  degrees={item.degrees}
                />
              )
            )}
            <div className="house-and-yogas">
              <FirstHouse {...reference} />
              {division.startsWith('D') && (
                <button
                  className="text-btn"
                  type="button"
                  aria-label={'Yogas in ' + division}
                  onClick={() => {
                    divisionForYoga(division);
                    go({ tab: 'Analysis', anchor: 'yoga-title' });
                  }}
                >
                  Yogas
                </button>
              )}
            </div>
            <div className="reading" aria-live="polite">
              <h3>
                {labels.planet(selected.name)}
                {selected.retrograde && ' ℞'} in {labels.sign(selected.index)} · House {selected.house}
              </h3>
              <p>
                {selected.position} · Sign lord · {labels.planet(planets[lords[selected.index]])}
              </p>
              <p>
                Nakshatra · {star.name} · Pada {star.pada} · {labels.planet(star.lord)}
                {(star.index !== birthStar.index || star.pada !== birthStar.pada) && (
                  <small className="birth-star">
                    D1 · {birthStar.name} · Pada {birthStar.pada} · {labels.planet(birthStar.lord)}
                  </small>
                )}
              </p>
              <details>
                <summary>Planet details and display</summary>
                <p>
                  {division} · {methods[division]}
                </p>
                {selection >= planets.length ? (
                  <p>
                    Outer planet · Same sign ·{' '}
                    {names(bodies.filter((b) => b !== selected && b.index === selected.index))}. This
                    placement does not rule houses or Vimshottari periods.
                  </p>
                ) : (
                  <>
                    <p>
                      Rules houses ·{' '}
                      {lords
                        .flatMap((lord, i) => (lord === selection ? [house(i, firstHouse)] : []))
                        .join(', ') || 'None'}{' '}
                      · Same sign ·{' '}
                      {names(bodies.filter((b) => b !== selected && b.index === selected.index))}
                    </p>
                    <p>
                      Aspects houses · {targets(selection).join(', ') || 'None'} · Receives from ·{' '}
                      {names(bodies.filter((_, i) => targets(i).includes(selected.house)))}
                    </p>
                    <p>
                      Mahadasha ·{' '}
                      {periods
                        .map(
                          (p) => new Date(p.start).getUTCFullYear() + '–' + new Date(p.end).getUTCFullYear(),
                        )
                        .join(', ')}
                    </p>
                  </>
                )}
                {style.includes('Indian') &&
                  (
                    [
                      ['degrees', 'Degrees'],
                      ['lines', 'Aspect lines'],
                      ['names', 'Full names'],
                    ] as const
                  ).map(([key, name]) => (
                    <BinaryChoice key={key} value={!!item[key]} set={(enabled) => update({ [key]: enabled })}>
                      {name}
                    </BinaryChoice>
                  ))}
                {style !== 'Table' && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      const svg = document.querySelector<SVGSVGElement>(
                        '#view-' + division + ' .chart-body svg',
                      );
                      if (svg) exportGraphic(svg, division, true);
                    }}
                  >
                    Download {division} PNG
                  </button>
                )}
              </details>
            </div>
          </div>
          {style === 'Table' ? (
            <Positions {...chart} stars={stars.bodies} />
          ) : (
            <div className="quick-positions">
              <Positions {...chart} stars={stars.bodies} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
