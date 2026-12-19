import { useMemo } from 'react';
import { ChevronDown, ChevronUp, Download, List } from 'lucide-react';
import { exportGraphic } from '../../downloads/graphic';
import { chartFor } from '../../astrology/varga';
import { lords, mansion, planets, type Sky } from '../../astrology/sky';
import { signs } from '../../astrology/chart';
import { Kundli } from './Kundli';
import { Positions, Wheel } from './Wheel';
import { divisions, placements, styles, title, type Style, type View } from './layout';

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
  const [label, sampleAsc] = divisions[division];
  const { ascendant, bodies } = useMemo(
    () => (natal ? chartFor(natal, division) : { ascendant: sampleAsc, bodies: placements(division) }),
    [natal, division, sampleAsc],
  );
  const selected = bodies[selection];
  const star = natal && mansion(natal.longitudes[selection]);
  const chart = {
    bodies,
    ascendant,
    selected,
    onSelect: (body: typeof selected) => choose(bodies.indexOf(body)),
  };
  return (
    <article className="chart panel" id={'view-' + division} tabIndex={-1} aria-label={title(division)}>
      <div className="row">
        <h2>
          <button type="button" className="chart-name" title="Replace chart" onClick={replace}>
            <span>{division}</span> {label}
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
        {!collapsed && style.endsWith('Indian') && (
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
            <fieldset className="styles" aria-label={division + ' display options'}>
              {styles.map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-label={option}
                  aria-pressed={style === option}
                  onClick={() => update({ style: option })}
                >
                  {option.split(' ')[0]}
                </button>
              ))}
            </fieldset>
          </div>
          <div className="chart-body">
            {style === 'Wheel' ? (
              <Wheel {...chart} />
            ) : (
              style !== 'Table' && (
                <Kundli
                  {...chart}
                  east={style === 'East Indian'}
                  south={style === 'South Indian'}
                  symbols={symbols}
                />
              )
            )}
            <div className="reading" aria-live="polite">
              <h3>
                {selected.name}
                {selected.retrograde && ' ℞'} in {selected.sign} · House {selected.house}
              </h3>
              <p>
                {!natal && division === 'D1'
                  ? selected.prompt
                  : `${selected.position} · ${signs[ascendant]} Lagna`}
              </p>
              {star && (
                <p>
                  Sign lord · {planets[lords[selected.index]]} · Birth star · {star.name} {star.pada} (
                  {star.lord})
                </p>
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
