import { useCallback, useLayoutEffect, useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function focusOption(event: KeyboardEvent<HTMLElement>) {
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  const { key } = event;
  if (!['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(key)) return;
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(.row-scroll)'),
  );
  const index = buttons.findIndex((button) => button === event.target);
  if (index < 0) return;
  event.preventDefault();
  if (key === 'Home') buttons[0].focus();
  else if (key === 'End') buttons[buttons.length - 1].focus();
  else buttons[index + (key === 'ArrowLeft' ? -1 : 1)]?.focus();
}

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
  const frame = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [overflow, showArrows] = useState(false);
  const [left, canGoLeft] = useState(false);
  const [right, canGoRight] = useState(false);
  const edges = useCallback((row: HTMLDivElement) => {
    canGoLeft(row.scrollLeft > 1);
    canGoRight(row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
  }, []);
  function scroll(direction: number) {
    const row = ref.current;
    if (row) row.scrollLeft += direction * row.clientWidth * 0.8;
  }
  useLayoutEffect(() => {
    const row = ref.current;
    const full = frame.current;
    const options = track.current;
    if (!row || !full || !options) return;
    const reveal = () => {
      // Compare against the full width so the arrows never keep themselves visible.
      showArrows(options.scrollWidth > full.clientWidth + 1);
      const target = options.querySelector<HTMLElement>('[aria-pressed=true]');
      if (value !== undefined && target) {
        const x = target.offsetLeft - row.scrollLeft;
        if (x < 0 || x + target.offsetWidth > row.clientWidth)
          row.scrollLeft = target.offsetLeft - (row.clientWidth - target.offsetWidth) / 2;
      }
      edges(row);
    };
    reveal();
    const resize = new ResizeObserver(reveal);
    resize.observe(row);
    resize.observe(options);
    return () => resize.disconnect();
  }, [value, edges]);
  return (
    <fieldset onKeyDown={focusOption} aria-label={label} className={'button-row ' + className}>
      {caption && <legend>{label}</legend>}
      <div className="row-frame" ref={frame}>
        {overflow && (
          <button
            className="row-scroll"
            type="button"
            tabIndex={-1}
            aria-label={`Scroll ${label} left`}
            disabled={!left}
            onClick={() => scroll(-1)}
          >
            <ChevronLeft size={17} />
          </button>
        )}
        <div className="row-window" ref={ref} onScroll={(event) => edges(event.currentTarget)}>
          <div className="row-options" ref={track}>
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
        </div>
        {overflow && (
          <button
            className="row-scroll"
            type="button"
            tabIndex={-1}
            aria-label={`Scroll ${label} right`}
            disabled={!right}
            onClick={() => scroll(1)}
          >
            <ChevronRight size={17} />
          </button>
        )}
      </div>
    </fieldset>
  );
}
