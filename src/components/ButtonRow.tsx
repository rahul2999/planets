import { useLayoutEffect, useRef, type ReactNode } from 'react';

// The row scrolls independently. Bringing a selected option into view must
// never move the whole page when charts mount or the user rotates a phone.
export function ButtonRow<T extends string>({
  label,
  items,
  value,
  set,
  display,
  accessible,
  caption = false,
  className = '',
}: {
  label: string;
  items: readonly T[];
  value?: T;
  set: (item: T) => void;
  display?: (item: T) => ReactNode;
  accessible?: (item: T) => string;
  caption?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || value === undefined) return;
    function reveal(row: HTMLDivElement) {
      const target = row.querySelector<HTMLElement>('[aria-pressed=true]');
      if (!target) return;
      const left = target.offsetLeft - row.scrollLeft;
      if (left < 0 || left + target.offsetWidth > row.clientWidth)
        row.scrollLeft = target.offsetLeft - (row.clientWidth - target.offsetWidth) / 2;
    }
    reveal(node);
    const resize = new ResizeObserver(() => reveal(node));
    resize.observe(node);
    return () => resize.disconnect();
  }, [value]);
  return (
    <fieldset aria-label={label} className={'button-row ' + className}>
      {caption && <legend>{label}</legend>}
      <div ref={ref}>
        {items.map((item) => (
          <button
            key={item}
            type="button"
            aria-label={accessible?.(item)}
            aria-pressed={value === undefined ? undefined : item === value}
            onClick={() => set(item)}
          >
            {display ? display(item) : item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
