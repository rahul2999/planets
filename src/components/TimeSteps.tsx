import { units, stepClock, type LocalClock } from '../locations/step';

export function TimeSteps({
  value,
  pick,
  compact = false,
  dateOnly = false,
}: {
  value: LocalClock;
  pick: (next: LocalClock) => void;
  compact?: boolean;
  dateOnly?: boolean;
}) {
  const visible = units.filter((unit) => !dateOnly || !['hour', '10 minutes'].includes(unit));
  const groups = compact ? visible.slice(0, 3) : visible;
  const pairs = groups.flatMap((unit) =>
    [-1, 1].map((dir) => {
      const next = stepClock(value, unit, dir);
      const label =
        (unit === '10 minutes' ? (dir < 0 ? '−10m, ' : '+10m, ') : '') +
        (dir < 0 ? 'Previous ' : 'Next ') +
        unit;
      const short = unit === '10 minutes' ? '10m' : unit;
      return (
        <button
          type="button"
          aria-label={label}
          key={label}
          disabled={!next}
          onClick={() => next && pick(next)}
        >
          {dir < 0 ? '−' : '+'}
          {short}
        </button>
      );
    }),
  );
  return (
    <fieldset
      className={groups.length === 4 ? 'time-steps calendar-steps' : 'time-steps'}
      aria-label="Step through time"
    >
      {pairs}
    </fieldset>
  );
}
