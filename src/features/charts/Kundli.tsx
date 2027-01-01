import { markerPitch } from './markers';
import { fieldPath } from './reference';
import { useNames } from './names';
import type { ChartProps } from './Wheel';
import { signs } from '../../astrology/chart';

const northern = [
  [200, 100],
  [100, 36],
  [36, 100],
  [100, 200],
  [36, 300],
  [100, 364],
  [200, 300],
  [300, 364],
  [364, 300],
  [300, 200],
  [364, 100],
  [300, 36],
];
const eastern = [
  [200, 67],
  [92, 36],
  [36, 93],
  [67, 200],
  [36, 307],
  [92, 364],
  [200, 333],
  [308, 364],
  [364, 307],
  [333, 200],
  [364, 93],
  [308, 36],
];
const southern = [
  [150, 50],
  [250, 50],
  [350, 50],
  [350, 150],
  [350, 250],
  [350, 350],
  [250, 350],
  [150, 350],
  [50, 350],
  [50, 250],
  [50, 150],
  [50, 50],
];

const uneven = southern.map((coords) =>
  coords.map((x) => ({ 50: 55, 150: 155, 250: 245, 350: 345 })[x] ?? x),
);
export function Kundli({
  bodies,
  ascendant,
  selected,
  highlight,
  onSelect,
  onReference,
  firstHouse = ascendant,
  south,
  irregular,
  east,
  symbols,
  lines,
  names,
  degrees,
}: ChartProps & {
  south: boolean;
  irregular?: boolean;
  east: boolean;
  symbols: boolean;
  lines?: number[];
  names?: boolean;
  highlight?: number[];
  degrees?: boolean;
}) {
  const labels = useNames();
  const grid = east ? eastern : south ? (irregular ? uneven : southern) : northern;
  const place = (h: number) => grid[south || east ? (h - 1 + firstHouse) % 12 : h - 1];
  const [x1, y1] = place(selected.house);
  return (
    <svg className="kundli" viewBox="-6 -6 412 412" aria-hidden="true">
      <rect x="-4" y="-4" width="408" height="408" rx="5" className="brass" />
      <rect width="400" height="400" className="brass" />
      {south || east ? (
        <>
          {east ? (
            <path
              className="brass"
              d="M133 0V400M267 0V400M0 133H400M0 267H400M0 0L133 133M0 400L133 267M400 400L267 267M400 0L267 133"
            />
          ) : (
            <path
              className="brass"
              d={
                irregular
                  ? 'M110 0V400M290 0V400M0 110H400M0 290H400M200 0V110M200 290V400M0 200H110M290 200H400'
                  : 'M100 0V400M300 0V400M0 100H400M0 300H400M200 0V100M200 300V400M0 200H100M300 200H400'
              }
            />
          )}
          <text x="200" y="179" className="zodiac-large">
            {String.fromCodePoint(9800 + firstHouse)}︎
          </text>
          <text x="200" y="225" className="asc-label" style={east ? { fontSize: '18px' } : undefined}>
            {labels.sign(firstHouse)} {firstHouse === ascendant ? 'Lagna' : 'H1'}
          </text>
        </>
      ) : (
        <>
          <path className="brass" d="M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z" />
          <path className="lagna" d="M200 1L299 100L200 199L101 100Z" />
          <circle cx="200" cy="200" r="14" className="centre" />
          <path
            className="ornament"
            d="M200 189Q201 199 210 200Q201 201 200 211Q199 201 190 200Q199 199 200 189"
          />
        </>
      )}
      {lines?.map((h) => {
        const [x2, y2] = place(h);
        return (
          <line
            key={h}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="5 4"
            opacity=".6"
          />
        );
      })}
      {onReference &&
        signs.map((_, i) => {
          const index = south || east ? i : (i + firstHouse) % 12;
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: The First house selector provides the keyboard equivalent.
            <path
              key={signs[index]}
              className="house-hit"
              data-sign={index}
              {...fieldPath(i, east, south, !!irregular)}
              onClick={() => onReference(index)}
            >
              <title>{'Read from ' + labels.sign(index)}</title>
            </path>
          );
        })}
      {signs.map((_, i) => {
        const index = south || east ? i : (i + firstHouse) % 12;
        const [x, y] = grid[i];
        const occupants = bodies.filter((b) => b.index === index);
        const count = occupants.length;
        const columns = Math.min(3, count);
        const side = !south && (x === 36 || x === 364);
        const triangle = side || (!south && (y === 36 || y === 364));
        const pitch = markerPitch(count, triangle, side, east);
        const top = count > 6 ? -36 : count > 3 ? -27 : -15;
        const tag =
          east && side
            ? y < 200
              ? count > 6
                ? -25
                : -19
              : -28
            : y === 36
              ? Math.max(-24, top)
              : y === 364 && count > 3
                ? -38
                : top;
        const label = south || east ? labels.short(labels.sign(index), 3) : String(index + 1);
        return (
          <g key={signs[index]} transform={`translate(${x} ${y})`}>
            <text
              className={index === ascendant ? 'sign-tag asc-marker' : 'sign-tag'}
              transform={east && triangle ? 'scale(.83)' : undefined}
              y={count ? tag : 0}
            >
              {index === ascendant ? 'Asc · ' : index === firstHouse ? 'H1 · ' : ''}
              {label}
            </text>
            {occupants.map((body, j) => {
              const row = Math.floor(j / columns);
              const width = Math.min(columns, count - row * columns);
              const dx = ((j % columns) - (width - 1) / 2) * pitch;
              const dy = tag + 10 + pitch * (row + 0.5);
              return (
                // biome-ignore lint/a11y/noStaticElementInteractions: The graphic mirrors the keyboard-accessible planet buttons below.
                <g
                  key={body.name}
                  className={`marker ${body.name} ${(highlight ? highlight.includes(bodies.indexOf(body)) : body === selected) ? 'active' : ''}`}
                  onClick={() => onSelect(body)}
                  transform={`translate(${dx} ${dy}) scale(${pitch / 38})`}
                >
                  <circle r={18} className="disc" />
                  <text
                    className={symbols && !names ? 'glyph' : 'abbrev'}
                    y={degrees ? -5 : 0}
                    transform={
                      names
                        ? 'scale(.56)'
                        : degrees
                          ? 'scale(.78)'
                          : !symbols && pitch <= 30 && !labels.native
                            ? 'scale(1.18)'
                            : undefined
                    }
                    textLength={names ? 54 : labels.native && !symbols ? 30 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {names
                      ? labels.planet(body.name)
                      : symbols
                        ? body.symbol + '︎'
                        : labels.short(labels.planet(body.name), 2)}
                  </text>
                  {degrees && (
                    <text className="abbrev" transform="translate(0 9) scale(.55)">
                      {body.position.split(' ')[0]}
                    </text>
                  )}
                  <title>
                    {body.name} {body.position}
                  </title>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
