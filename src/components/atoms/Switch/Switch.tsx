import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/utils';

export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'role'
> {
  size?: 'sm' | 'md';
  /** Styles the wrapper (layout). */
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

const TRACK = { sm: 'h-5 w-8', md: 'h-6 w-10' };
const THUMB = { sm: 'size-4', md: 'size-5' };
// Travel = track width - thumb - 2 x 2px inset. While pressed the thumb stretches (iOS-like)
// and, when on, shifts left by the extra width so it stays anchored to the right edge.
const MOVE = {
  sm: 'peer-checked:translate-x-3 peer-active:w-5 peer-checked:peer-active:translate-x-2',
  md: 'peer-checked:translate-x-4 peer-active:w-6 peer-checked:peer-active:translate-x-3',
};

/**
 * On/off toggle for settings that apply immediately (BeUI switch look and spring).
 * A native <input type="checkbox" role="switch">: works with react-hook-form `register`,
 * labels and the keyboard (Space). The thumb glides on the `ease-spring` CSS curve.
 */
export function Switch({ size = 'md', className, ref, ...props }: SwitchProps) {
  return (
    <span className={cn('relative inline-grid shrink-0 items-center', className)}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        className={cn(
          'peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-full bg-line-strong inset-shadow-xs',
          'transition-colors duration-200 ease-out hover:bg-fg-subtle/70',
          'checked:bg-primary checked:hover:bg-primary-hover',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          TRACK[size],
        )}
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none col-start-1 row-start-1 ml-0.5 justify-self-start rounded-full bg-white shadow-sm ring-1 ring-black/5',
          'transition-[translate,width] duration-500 ease-spring motion-reduce:transition-none',
          'peer-disabled:shadow-none',
          THUMB[size],
          MOVE[size],
        )}
      />
    </span>
  );
}
