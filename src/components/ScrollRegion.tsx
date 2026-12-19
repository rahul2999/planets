import type { ReactNode } from 'react';

export function ScrollRegion({
  label,
  children,
  className = 'matrix',
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users must be able to scroll wide or tall data panels.
    <section className={className} aria-label={label} tabIndex={0}>
      {children}
    </section>
  );
}
