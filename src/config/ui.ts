/**
 * Device sizes, shared by CSS and TypeScript.
 *
 * CSS: `src/app/globals.css` defines the same values as the Tailwind variants `tablet:` and
 * `desktop:` (mobile = no prefix). Change both places together.
 *
 * Prefer CSS variants for layout (no flicker, works without JavaScript). Use the values
 * below (through `useDevice()`) only when BEHAVIOUR differs per device.
 */
export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;

export type Device = (typeof DEVICES)[number];

/** Minimum viewport width in pixels for each device (mobile starts at 0). */
export const DEVICE_MIN_WIDTH: Record<Device, number> = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
};

/** Device for a viewport width: 500 -> mobile, 800 -> tablet, 1440 -> desktop. */
export function deviceForWidth(width: number): Device {
  if (width >= DEVICE_MIN_WIDTH.desktop) {
    return 'desktop';
  }
  return width >= DEVICE_MIN_WIDTH.tablet ? 'tablet' : 'mobile';
}
