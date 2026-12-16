'use client';

import { useSyncExternalStore } from 'react';
import { type Device, DEVICE_MIN_WIDTH, deviceForWidth } from '@/config/ui';

const QUERIES = [
  `(min-width: ${DEVICE_MIN_WIDTH.tablet}px)`,
  `(min-width: ${DEVICE_MIN_WIDTH.desktop}px)`,
];

function subscribe(onChange: () => void): () => void {
  const lists = QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener('change', onChange));
  return () => lists.forEach((list) => list.removeEventListener('change', onChange));
}

const getSnapshot = (): Device => deviceForWidth(window.innerWidth);

/** The server cannot know the screen size; render the desktop variant until hydration. */
const getServerSnapshot = (): Device => 'desktop';

/**
 * Current device class ('mobile' | 'tablet' | 'desktop'), updated when the window is resized
 * across a breakpoint.
 *
 * For LAYOUT use the CSS variants (`tablet:`, `desktop:`) or `<Show on="mobile">` instead —
 * they need no JavaScript and never flicker. Use this hook only for behaviour, e.g. how many
 * rows to load or whether a panel opens as a drawer.
 */
export function useDevice(): Device {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
