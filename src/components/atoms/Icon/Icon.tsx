import type { SVGAttributes } from 'react';
import { cn } from '@/lib/utils';

/** Circle as a path, so every icon is a plain list of path strings. */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/**
 * Icons that administrators can choose for a menu. Keep this list in sync with
 * `MENU_ICONS` in the backend (src/modules/menus/menu.constants.ts).
 */
const MENU_ICON_PATHS = {
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M10 21v-6h4v6'],
  dashboard: ['M4 4h7v7H4z', 'M13 4h7v4h-7z', 'M13 10h7v10h-7z', 'M4 13h7v7H4z'],
  users: [
    circle(9, 8, 3.5),
    'M2.5 20a6.5 6.5 0 0 1 13 0',
    'M16 4.5a3.5 3.5 0 0 1 0 7',
    'M18 14a6 6 0 0 1 3.5 6',
  ],
  shield: ['M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z', 'm9 12 2 2 4-4'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  folder: [
    'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z',
  ],
  file: [
    'M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z',
    'M14 3v5h5',
    'M8.5 13h7',
    'M8.5 17h7',
  ],
  user: [circle(12, 8, 4), 'M4 21a8 8 0 0 1 16 0'],
  settings: [
    'M4 6h10',
    'M18 6h2',
    'M4 12h4',
    'M12 12h8',
    'M4 18h12',
    circle(16, 6, 2),
    circle(10, 12, 2),
    circle(18, 18, 2),
  ],
  info: [circle(12, 12, 9), 'M12 11v5', 'M12 7.5h.01'],
  mail: ['M3 5.5h18v13H3z', 'm3 6 9 7 9-7'],
  link: [
    'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1',
    'M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  ],
  chart: ['M4 4v16h16', 'M8 16v-5', 'M12 16V8', 'M16 16v-3'],
  briefcase: [
    'M3 7.5h18V19H3z',
    'M8.5 7.5v-2A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5v2',
    'M3 12.5h18',
  ],
  building: [
    'M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V21',
    'M15 9h3.5a1.5 1.5 0 0 1 1.5 1.5V21',
    'M3 21h18',
    'M8.5 7h3',
    'M8.5 11h3',
    'M8.5 15h3',
  ],
  clipboard: [
    'M9 3.5h6v3H9z',
    'M9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15',
    'M9 12h6',
    'M9 16h4',
  ],
  globe: [circle(12, 12, 9), 'M3 12h18', 'M12 3a14 14 0 0 1 0 18', 'M12 3a14 14 0 0 0 0 18'],
} as const satisfies Record<string, readonly string[]>;

/** Icons used by the UI itself (not selectable for menus). */
const UI_ICON_PATHS = {
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  'chevron-down': ['m6 9 6 6 6-6'],
  'chevron-left': ['m15 6-6 6 6 6'],
  'chevron-right': ['m9 6 6 6-6 6'],
  'arrow-left': ['M19 12H5', 'm11 6-6 6 6 6'],
  'arrow-right': ['M5 12h14', 'm13 6 6 6-6 6'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  key: [circle(8, 15, 4), 'm10.8 12.2 8.2-8.2', 'm16 7 3 3', 'm14 9 2 2'],
  plus: ['M12 5v14', 'M5 12h14'],
  check: ['m5 12 5 5 9-10'],
  search: [circle(11, 11, 7), 'm20 20-3.5-3.5'],
  pencil: ['M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16z', 'm13.5 6.5 4 4'],
  trash: [
    'M4 7h16',
    'M10 11v6',
    'M14 11v6',
    'M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12',
    'M9 7V4h6v3',
  ],
  download: ['M12 4v11', 'm7 10 5 5 5-5', 'M5 20h14'],
  upload: ['M12 15V4', 'm7 9 5-5 5 5', 'M5 20h14'],
  power: ['M12 3v9', 'M6.3 6.3a8 8 0 1 0 11.4 0'],
  clock: [circle(12, 12, 9), 'M12 7v5l3 2'],
  calendar: ['M4 5.5h16V20H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  monitor: ['M3 4.5h18v12H3z', 'M8 21h8', 'M12 16.5V21'],
  smartphone: ['M7 3h10v18H7z', 'M11 18h2'],
  image: ['M3 5h18v14H3z', circle(8.5, 9.5, 1.5), 'm21 15-5-5L5 19'],
  layers: ['m12 3 9 5-9 5-9-5z', 'm3 13 9 5 9-5'],
  sun: [
    circle(12, 12, 4),
    'M12 2.5v2',
    'M12 19.5v2',
    'm5.3 5.3 1.4 1.4',
    'm17.3 17.3 1.4 1.4',
    'M2.5 12h2',
    'M19.5 12h2',
    'm5.3 18.7 1.4-1.4',
    'm17.3 6.7 1.4-1.4',
  ],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', circle(12, 12, 3)],
  'eye-off': [
    'M3 3l18 18',
    'M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.1 4',
    'M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6',
    'M9.9 9.9a3 3 0 0 0 4.2 4.2',
  ],
  inbox: ['M3 13h5l1.5 3h5L16 13h5', 'M5.5 5h13L21 13v6H3v-6z'],
  'user-plus': [circle(9, 8, 4), 'M2 21a7 7 0 0 1 14 0', 'M19 8v6', 'M16 11h6'],
  'check-circle': [circle(12, 12, 9), 'm8 12 3 3 5-6'],
  'alert-circle': [circle(12, 12, 9), 'M12 8v5', 'M12 16.5h.01'],
  'alert-triangle': [
    'M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    'M12 9v4',
    'M12 17h.01',
  ],
  'x-circle': [circle(12, 12, 9), 'm15 9-6 6', 'm9 9 6 6'],
  'cloud-off': [
    'm3 3 18 18',
    'M8.2 6.4A6 6 0 0 1 16.7 10H17a4 4 0 0 1 2.9 6.8',
    'M17 19H7a5 5 0 0 1-1.9-9.6',
  ],
  refresh: [
    'M20 11a8 8 0 0 0-14.9-3.5L4 9',
    'M4 4v5h5',
    'M4 13a8 8 0 0 0 14.9 3.5L20 15',
    'M20 20v-5h-5',
  ],
  logout: [
    'M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15',
    'M10 17l-5-5 5-5',
    'M5 12h11',
  ],
} as const satisfies Record<string, readonly string[]>;

const ICON_PATHS = { ...MENU_ICON_PATHS, ...UI_ICON_PATHS };

export type IconName = keyof typeof ICON_PATHS;
export type MenuIconName = keyof typeof MENU_ICON_PATHS;

export const MENU_ICON_NAMES = Object.keys(MENU_ICON_PATHS) as MenuIconName[];

/** Narrows a value from the API (menu icon) to a known icon; unknown names render nothing. */
export function isIconName(value: unknown): value is IconName {
  return typeof value === 'string' && Object.hasOwn(ICON_PATHS, value);
}

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  name: IconName;
  /** Accessible name. Omit for decorative icons next to a text label (hidden from readers). */
  title?: string;
  size?: number;
}

/**
 * Inline SVG icon set (no icon font, no external requests — CSP friendly).
 * Add an icon: append its 24x24 path strings to UI_ICON_PATHS above.
 */
export function Icon({ name, title, size = 20, className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      className={cn('shrink-0', className)}
      {...props}
    >
      {ICON_PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
