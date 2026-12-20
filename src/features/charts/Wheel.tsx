import type { mansion } from '../../astrology/sky';
import { markerAngles } from './markers';
import { useNames } from './names';
import { signs, type Placement } from '../../astrology/chart';
import type { ChartView } from './reference';

export interface ChartProps extends ChartView {
  selected: Placement;
  onReference?: (index: number) => void;
  onSelect: (body: Placement) => void;
}

function point(degrees: number, radius: number) {
  const rad = (degrees * Math.PI) / 180;
  return [-Math.cos(rad) * radius, Math.sin(rad) * radius];
}

function spokes(count: number, start: number, end: (i: number) => number) {
  return Array.from({ length: count }, (_, i) => i).map((i) => (
    <line key={(360 * i) / count} transform={`rotate(${(-360 * i) / count})`} x1={-start} x2={-end(i)} />
  ));
}

function stars(count: number, offset: number, radius: number, size: number) {
  return Array.from({ length: count }, (_, i) => i).map((i) => (
    <path
      key={(i * 360) / count + offset}
      transform={`translate(${point((i * 360) / count + offset, radius)}) scale(${size})`}
      d="M0 -1Q.08 -.08 .78 0Q.08 .08 0 1Q-.08 .08 -.78 0Q-.08 -.08 0 -1"
    />
  ));
}

export function Wheel({
  bodies,
  ascendant,
  firstHouse = ascendant,
  selected,
  onSelect,
  onReference,
}: ChartProps) {
  const labels = markerAngles(bodies.map((b) => b.angle));
  const radius = 17;
  return (
    <svg className="wheel" viewBox="-265 -265 530 530" aria-hidden="true">
      <circle r="250" className="paper" />
      <circle r="241" className="sky" />
      <circle r="201" className="paper" />
      <g className="brass">
        <circle r="249" />
        <circle r="237" />
        <circle r="205" />
        {spokes(12, 201, () => 241)}
        {spokes(72, 201, (i) => (i % 3 ? 195 : 190))}
      </g>
      <g className="grid">
        <circle r="185" />
        <circle r="115" />
        <circle r="87" />
        {spokes(12, 87, () => 201)}
      </g>
      {signs.map((_, i) => {
        const mid = i * 30 + 15;
        const sign = (i + firstHouse) % 12;
        const isAscendant = sign === ascendant;
        const tilt = mid < 180 ? 90 - mid : 270 - mid;
        return (
          <g key={signs[sign]}>
            {onReference && (
              // biome-ignore lint/a11y/noStaticElementInteractions: The First house selector provides the keyboard equivalent.
              <path
                className="house-hit"
                data-sign={sign}
                d={
                  'M' +
                  point(mid - 15, 87) +
                  'L' +
                  point(mid - 15, 241) +
                  'A241 241 0 0 0 ' +
                  point(mid + 15, 241) +
                  'L' +
                  point(mid + 15, 87) +
                  'A87 87 0 0 1 ' +
                  point(mid - 15, 87) +
                  'Z'
                }
                onClick={() => onReference(sign)}
              >
                <title>{'Read from ' + signs[sign]}</title>
              </path>
            )}
            <text className="zodiac" transform={`translate(${point(mid, 221)})`}>
              {String.fromCodePoint(9800 + sign)}︎
            </text>
            <text
              className={isAscendant ? 'number asc-marker' : 'number'}
              transform={`translate(${point(mid, 101)})${isAscendant ? ' rotate(' + tilt + ')' : ''}`}
            >
              {isAscendant ? 'Asc ' + (i + 1) : i === 0 ? 'H1' : i + 1}
            </text>
          </g>
        );
      })}
      <g className="ornament">
        {stars(12, 0, 249, 7)}
        {stars(4, 45, 292, 12)}
        {stars(4, 41, 283, 4)}
      </g>
      <circle r="82" className="sky" />
      <g className="brass">
        <circle r="77" />
        <circle r="48" />
        <circle r="45" />
        {spokes(48, 52, (i) => (i % 2 ? 58 : 68))}
      </g>
      <g className="ornament">{stars(8, 0, 68, 5)}</g>
      <text className="focus-symbol" y="2">
        {selected.symbol}︎
      </text>
      {bodies.map((body, i) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: The graphic mirrors the keyboard-accessible planet buttons below.
        <g
          key={body.name}
          className={`marker ${body.name} ${body === selected ? 'active' : ''}`}
          onClick={() => onSelect(body)}
        >
          <line
            x1={point(labels[i], 150)[0]}
            y1={point(labels[i], 150)[1]}
            x2={point(body.angle, 199)[0]}
            y2={point(body.angle, 199)[1]}
          />
          <circle r="3" transform={`translate(${point(body.angle, 199)})`} />
          <g transform={`translate(${point(labels[i], 150)})`}>
            <circle r={radius} className="disc" />
            <text transform={`scale(${radius / 23})`} y="1">
              {body.symbol}︎
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Positions({
  bodies,
  selected,
  onSelect,
  stars,
}: ChartProps & { stars: ReturnType<typeof mansion>[] }) {
  const labels = useNames();
  return (
    <>
      <div className="columns line" aria-hidden="true">
        <span>Planet</span>
        <span>Sign</span>
        <span>Nakshatra</span>
        <span className="house-column" title="House">
          House
        </span>
      </div>
      <fieldset className="positions" aria-label="Planet placements">
        {bodies.map((body, i) => (
          <button
            type="button"
            key={body.name}
            className={'line ' + body.name}
            aria-pressed={body === selected}
            onClick={() => onSelect(body)}
          >
            <span>
              <b aria-hidden="true">{body.symbol}︎</b>
              <span lang={labels.lang}>{labels.planet(body.name)}</span>
            </span>
            <span>
              <i aria-hidden="true">{String.fromCodePoint(9800 + body.index)}︎</i>
              <span className="cell-stack">
                <span lang={labels.lang}>{labels.sign(body.index)}</span>
                <small>{body.position}</small>
              </span>
            </span>
            <span className="cell-stack planet-star">
              {stars[i].name}
              <small>
                Pada {stars[i].pada} · {labels.planet(stars[i].lord)}
              </small>
            </span>
            <span>
              <span className="sr-only">House </span>
              {body.house}
            </span>
          </button>
        ))}
      </fieldset>
    </>
  );
}
