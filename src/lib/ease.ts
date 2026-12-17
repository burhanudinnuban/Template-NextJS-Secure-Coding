/**
 * Motion tokens (BeUI, https://beui.dev): the easing curves and spring physics every
 * animated component shares, so the whole app moves the same way.
 * The CSS side lives in globals.css (`ease-out`, `ease-spring`, `animate-*`); keep them in sync.
 *
 * File name and exports match BeUI's `@/lib/ease`, so a component copied from beui.dev
 * works without edits (review it first: see docs "Komponen UI (BeUI)").
 */

/** Fast start, soft landing: entrances, hovers, colour changes. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
/** Accelerating curve for things that fall away. Not for UI entrances. */
export const EASE_IN = [0.55, 0, 1, 0.45] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** Drawers and sheets sliding in from an edge. */
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** CSS string form of EASE_OUT. */
export const EASE_OUT_CSS = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Press feedback on buttons and other tappable surfaces. */
export const SPRING_PRESS = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 } as const;

/** Content swaps: label/icon slots trading places inside a control. */
export const SPRING_SWAP = { type: 'spring', stiffness: 460, damping: 30, mass: 0.55 } as const;

/** Overlay panel entrances: modals and sheets. */
export const SPRING_PANEL = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 } as const;

/** Shared-layout glides: pills, indicators and panels moving between positions. */
export const SPRING_LAYOUT = { type: 'spring', stiffness: 360, damping: 32, mass: 0.6 } as const;
