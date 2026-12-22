'use client';

import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/atoms';
import { NavLink } from '@/components/molecules';
import { isActivePath, type NavigationItem } from '../navigation.types';

export interface TopNavigationProps {
  items: NavigationItem[];
  ariaLabel: string;
  externalLabel: string;
  /** `vertical` for the mobile menu. */
  orientation?: 'horizontal' | 'vertical';
}

const itemClass = (active: boolean) =>
  cn(
    'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-brand-600',
    active ? 'text-accent' : 'text-fg-soft hover:bg-surface-hover hover:text-fg',
  );

function ItemLink({
  item,
  pathname,
  externalLabel,
}: {
  item: NavigationItem;
  pathname: string;
  externalLabel: string;
}) {
  if (!item.href) {
    return null;
  }
  const active = isActivePath(pathname, item.href);
  return (
    <NavLink
      href={item.href}
      external={item.external}
      aria-current={active ? 'page' : undefined}
      className={itemClass(active)}
    >
      {item.label}
      {item.external && (
        <>
          <Icon name="external" size={14} className="text-fg-subtle" />
          <span className="sr-only">({externalLabel})</span>
        </>
      )}
    </NavLink>
  );
}

/**
 * Menu of the public website. Horizontally, sub-menus open in a `<details>` drop-down
 * (works without JavaScript); vertically (mobile) they are listed indented.
 */
export function TopNavigation({
  items,
  ariaLabel,
  externalLabel,
  orientation = 'horizontal',
}: TopNavigationProps) {
  const pathname = usePathname();
  const vertical = orientation === 'vertical';

  return (
    <nav aria-label={ariaLabel}>
      <ul className={vertical ? 'space-y-1' : 'flex flex-wrap items-center gap-1'}>
        {items.map((item) => {
          const hasChildren = Boolean(item.children && item.children.length > 0);
          if (!hasChildren) {
            return (
              <li key={item.key}>
                <ItemLink item={item} pathname={pathname} externalLabel={externalLabel} />
              </li>
            );
          }
          if (vertical) {
            return (
              <li key={item.key}>
                {item.href ? (
                  <ItemLink item={item} pathname={pathname} externalLabel={externalLabel} />
                ) : (
                  <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-fg-subtle uppercase">
                    {item.label}
                  </p>
                )}
                <ul className="ml-3 space-y-1 border-l border-line pl-2">
                  {item.children?.map((child) => (
                    <li key={child.key}>
                      <ItemLink item={child} pathname={pathname} externalLabel={externalLabel} />
                    </li>
                  ))}
                </ul>
              </li>
            );
          }
          return (
            <li key={item.key} className="relative">
              <details className="group">
                <summary className={cn(itemClass(false), 'cursor-pointer list-none')}>
                  {item.label}
                  <Icon
                    name="chevron-down"
                    size={14}
                    className="transition-transform group-open:rotate-180"
                  />
                </summary>
                <ul className="absolute left-0 z-30 mt-2 min-w-52 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
                  {item.href && (
                    <li>
                      <ItemLink item={item} pathname={pathname} externalLabel={externalLabel} />
                    </li>
                  )}
                  {item.children?.map((child) => (
                    <li key={child.key}>
                      <ItemLink item={child} pathname={pathname} externalLabel={externalLabel} />
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
