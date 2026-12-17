'use client';

import { type InputHTMLAttributes, type Ref, useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Dash instead of a tick, for a partly selected group ("select all"). Announced as "mixed". */
  indeterminate?: boolean;
  /** Styles the wrapper (use it for layout: `className="mt-0.5"`). */
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * BeUI-style checkbox: the tick draws itself in, the box springs on press.
 * Still a native <input type="checkbox">, so react-hook-form `register`, form posts,
 * labels and keyboard all work as usual. Pure CSS motion (strict-CSP friendly).
 */
export function Checkbox({ indeterminate = false, className, ref, ...props }: CheckboxProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);

  // `indeterminate` only exists as a DOM property (there is no HTML attribute for it).
  useLayoutEffect(() => {
    const input = wrapperRef.current?.firstElementChild;
    if (input instanceof HTMLInputElement) {
      input.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <span
      ref={wrapperRef}
      className={cn(
        'relative inline-grid size-4 shrink-0 place-items-center transition-[scale] duration-200 ease-out',
        // The whole box (tick included) springs in while pressed.
        'motion-safe:has-[input:active:enabled]:scale-90',
        className,
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        className={cn(
          'peer col-start-1 row-start-1 size-4 cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-surface shadow-xs',
          'transition-[background-color,border-color,box-shadow] duration-200 ease-out',
          'hover:border-fg-subtle',
          'checked:border-primary checked:bg-primary checked:hover:bg-primary-hover',
          'indeterminate:border-primary indeterminate:bg-primary',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'aria-invalid:border-destructive',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
        {...props}
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={cn(
          'pointer-events-none col-start-1 row-start-1 size-3 text-primary-foreground',
          'opacity-0 transition-opacity duration-150 [--check:1] [--dash:1]',
          'peer-checked:opacity-100 peer-checked:[--check:0]',
          'peer-indeterminate:opacity-100 peer-indeterminate:[--check:1] peer-indeterminate:[--dash:0]',
        )}
      >
        {[
          ['M5 13l4 4L19 7', '[stroke-dashoffset:var(--check)]'],
          ['M6 12h12', '[stroke-dashoffset:var(--dash)]'],
        ].map(([path, offset]) => (
          <path
            key={path}
            d={path}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              '[stroke-dasharray:1] transition-[stroke-dashoffset] delay-[40ms] duration-300 ease-out motion-reduce:transition-none',
              offset,
            )}
          />
        ))}
      </svg>
    </span>
  );
}
