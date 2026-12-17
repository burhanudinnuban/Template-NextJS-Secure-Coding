// Small framework-free helpers.
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** Teaches tailwind-merge the custom animation/easing tokens from globals.css. */
const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      animate: ['shimmer', 'shake', 'pop-in', 'fade-up'],
      ease: ['spring', 'drawer'],
    },
  },
});

/**
 * Joins class names, skipping falsy values, and lets a later Tailwind class override an
 * earlier one of the same kind: `cn('h-10 px-3', isActive && 'bg-surface', className)`.
 * (Same helper BeUI / shadcn components expect.)
 */
export function cn(...inputs: ClassValue[]): string {
  return mergeClasses(clsx(inputs));
}

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/** 1536 -> "1.5 KB" (formatted for the given locale). */
export function formatBytes(bytes: number, locale: string): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${formatted} ${UNITS[unit]}`;
}

/** Triggers a browser download for a Blob without navigating away. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Give the browser time to start the download before releasing the memory.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
