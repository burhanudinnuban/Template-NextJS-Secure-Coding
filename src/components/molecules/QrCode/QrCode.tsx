'use client';

import { useMemo } from 'react';
import { encode } from 'uqr';
import { cn } from '@/lib/utils';

export interface QrCodeProps {
  value: string;
  /** Accessible name (the QR code is an image for screen readers). */
  label: string;
  className?: string;
}

/**
 * QR code drawn as one SVG path, generated in the browser (the value never leaves the page).
 * React elements only — no `innerHTML`, no inline styles — so it works with the strict CSP.
 * Always dark on white: authenticator apps read inverted codes poorly.
 */
export function QrCode({ value, label, className }: QrCodeProps) {
  const { size, path } = useMemo(() => {
    const qr = encode(value, { ecc: 'M', border: 2 });
    const segments: string[] = [];
    qr.data.forEach((row, y) => {
      row.forEach((dark, x) => {
        if (dark) {
          segments.push(`M${x} ${y}h1v1h-1z`);
        }
      });
    });
    return { size: qr.size, path: segments.join('') };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn('rounded-lg bg-white text-black', className)}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
