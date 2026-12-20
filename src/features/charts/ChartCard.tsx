import { useReference, FirstHouse } from './References';
import { readFrom } from './reference';
import { useMemo } from 'react';
import { ChevronDown, ChevronUp, Download, List } from 'lucide-react';
import { exportGraphic } from '../../downloads/graphic';
import { dasha } from '../../astrology/timing';
import { chartFor, methods } from '../../astrology/varga';
import { lords, mansion, planets, type Sky } from '../../astrology/sky';
import { useNames } from './names';
import { Kundli } from './Kundli';
import { Positions, Wheel } from './Wheel';
import { divisions, placements, styles, type Style, type View } from './layout';

export function ChartCard({
  item,
  update,
  replace,
  natal,
  selection,
  choose,
}: {
  natal?: Sky;
  selection: number;
  choose: (index: number) => void;
  item: View;
  update: (patch: Partial<View>) => void;
  replace: () => void;
}) {
  const { division, collapsed, style, symbols } = item;
  const labels = useNames();
  const [, sampleAsc] = divisions[division];
  const original = useMemo(
    () => (natal ? chartFor(natal, division) : { ascendant: sampleAsc, bodies: placements(division) }),
    [natal, division, sampleAsc],
  );
  const reference = useReference(division, original.ascendant);
  const { ascendant, bodies } = readFrom(original, reference.value);
  const shifted = ascendant !== original.ascendant;
  const selected = bodies[selection];
  const star = natal && mansion(natal.longitudes[selection]);
  const targets = (i: number) =>
    i > 6
      ? []
      : [7, ...(i === 2 ? [4, 8] : i === 4 ? [5, 9] : i === 6 ? [3, 10] : [])].map(
          (n) => ((bodies[i].house + n - 2) % 12) + 1,
        );
  const names = (items: typeof bodies) => items.map((b) => labels.planet(b.name)).join(', ') || 'None';
  const periods = natal
    ? dasha(natal.at, natal.longitudes[1], natal.settings.year).filter((p) => p.lord === selection)
    : [];
  const chart = {
    bodies,
    ascendant,
    selected,
    onReference: reference.set,
    shifted,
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
      {!collapsed && (
        <div className={natal && style !== 'Table' ? 'chart-grid' : undefined}>
          <div className="card-options">
            <select
              className="mobile-style"
              aria-label={division + ' chart style'}
              value={style}
              onChange={(e) => update({ style: e.target.value as Style })}
            >
              {styles.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <FirstHouse {...reference} />
            <fieldset className="styles" aria-label={division + ' display options'}>
              {styles.map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-label={option}
                  aria-pressed={style === option}
                  onClick={() => update({ style: option })}
                >
                  {option.endsWith('Irregular') ? 'Uneven' : option.split(' ')[0]}
                </button>
              ))}
            </fieldset>
          </div>
          <div className="chart-body">
            {shifted && (
              <p className="reference-note" role="status">
                Reading from {labels.sign(ascendant)} · original H
                {((ascendant + 12 - original.ascendant) % 12) + 1}. Birth positions unchanged.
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
            <div className="reading" aria-live="polite">
              <h3>
                {labels.planet(selected.name)}
                {selected.retrograde && ' ℞'} in {labels.sign(selected.index)} · House {selected.house}
              </h3>
              <p>
                {!shifted && !natal && division === 'D1'
                  ? selected.prompt
                  : `${selected.position} · ${labels.sign(ascendant)} ${shifted ? 'first house' : 'Lagna'}`}
              </p>
              {star && (
                <p>
                  Sign lord · {labels.planet(planets[lords[selected.index]])} · Birth star · {star.name}{' '}
                  {star.pada} ({labels.planet(star.lord)})
                </p>
              )}
              {natal && (
                <details>
                  <summary>Planet details and display</summary>
                  <p>
                    {division} · {methods[division]}
                  </p>
                  <p>
                    Rules houses ·{' '}
                    {lords
                      .flatMap((lord, i) => (lord === selection ? [((i + 12 - ascendant) % 12) + 1] : []))
                      .join(', ') || 'None'}{' '}
                    · Same sign · {names(bodies.filter((b) => b !== selected && b.index === selected.index))}
                  </p>
                  <p>
                    Aspects houses · {targets(selection).join(', ') || 'None'} · Receives from ·{' '}
                    {names(bodies.filter((_, i) => targets(i).includes(selected.house)))}
                  </p>
                  <p>
                    Mahadasha ·{' '}
                    {periods
                      .map((p) => new Date(p.start).getUTCFullYear() + '–' + new Date(p.end).getUTCFullYear())
                      .join(', ')}
                  </p>
                  {style.includes('Indian') &&
                    (
                      [
                        ['degrees', 'Degrees'],
                        ['lines', 'Aspect lines'],
                        ['names', 'Full names'],
                      ] as const
                    ).map(([key, name]) => (
                      <label className="check" key={key}>
                        <input
                          type="checkbox"
                          checked={!!item[key]}
                          onChange={() => update({ [key]: !item[key] })}
                        />
                        {name}
                      </label>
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
              )}
            </div>
          </div>
          {style === 'Table' ? (
            <Positions {...chart} />
          ) : natal ? (
            <div className="quick-positions">
              <Positions {...chart} />
            </div>
          ) : (
            <details className="planet-list">
              <summary>
                <List />
                Planetary positions <ChevronDown />
              </summary>
              <Positions {...chart} />
            </details>
          )}
        </div>
      )}
    </article>
  );
}
