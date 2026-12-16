import type { ReactNode } from 'react';
import type { Device } from '@/config/ui';
import { cn } from '@/lib/utils';

export interface ShowProps {
  /** Device(s) on which the content is visible. */
  on: Device | readonly Device[];
  /** `span` inside text, `div` for blocks. */
  as?: 'div' | 'span';
  className?: string;
  children: ReactNode;
}

/**
 * Class that HIDES an element on a device. Literal strings so Tailwind can find them.
 * Hidden content is `display: none`, so screen readers skip it too.
 */
const HIDE_ON: Record<Device, string> = {
  mobile: 'max-tablet:hidden',
  tablet: 'tablet:max-desktop:hidden',
  desktop: 'desktop:hidden',
};

/**
 * Renders content only on some devices — pure CSS, so there is no flicker and it works in
 * server components: `<Show on="mobile">…</Show>`, `<Show on={['tablet', 'desktop']}>…</Show>`.
 */
export function Show({ on, as: Tag = 'div', className, children }: ShowProps) {
  const visible: readonly Device[] = typeof on === 'string' ? [on] : on;
  const hidden = (Object.keys(HIDE_ON) as Device[]).filter((device) => !visible.includes(device));
  return (
    <Tag className={cn(...hidden.map((device) => HIDE_ON[device]), className)}>{children}</Tag>
  );
}
