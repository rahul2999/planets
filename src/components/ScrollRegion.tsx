import type { ReactNode } from 'react';

export function ScrollRegion({label,children,className='matrix'}: {
  label:string; children:ReactNode; className?:string;
}) {
  // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users must be able to scroll wide or tall data panels.
  return <section className={className} aria-label={label} tabIndex={0}>{children}</section>;
}
