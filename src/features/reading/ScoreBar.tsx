// The printed value and reference remain readable without color.
export function ScoreBar({ value, reference, max }: { value: number; reference: number; max: number }) {
  return (
    <span className="score-bar" aria-hidden="true">
      <span
        className={value >= reference ? 'meets' : 'below'}
        style={{ width: Math.max(0, (100 * value) / max) + '%' }}
      />
      <i style={{ left: (100 * reference) / max + '%' }} />
    </span>
  );
}
