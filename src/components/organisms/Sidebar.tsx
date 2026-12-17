'use client';

import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Icon } from '../atoms/Icon';
import { Skeleton } from '../atoms/Skeleton';
import { NavLink } from '../molecules/NavLink';
import { isActivePath, type NavigationItem } from './navigation.types';

export interface SidebarProps {
  items: NavigationItem[];
  ariaLabel: string;
  /** Shows placeholders while the menu is being loaded. */
  loading?: boolean;
  /** Screen-reader hint for links that open in a new tab. */
  externalLabel: string;
}

const linkClass = (active: boolean, nested: boolean) =>
  cn(
    'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-brand-300',
    nested && 'py-1.5 pl-10',
    active ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white',
  );

function SidebarLink({
  item,
  pathname,
  externalLabel,
  nested = false,
}: {
  item: NavigationItem;
  pathname: string;
  externalLabel: string;
  nested?: boolean;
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
      className={linkClass(active, nested)}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-brand-400"
        />
      )}
      {item.icon && !nested && (
        <Icon
          name={item.icon}
          size={18}
          className={active ? 'text-brand-300' : 'text-slate-400 group-hover:text-slate-200'}
        />
      )}
      <span className="flex-1 truncate">{item.label}</span>
      {item.external && (
        <>
          <Icon name="external" size={14} className="text-slate-500" />
          <span className="sr-only">({externalLabel})</span>
        </>
      )}
    </NavLink>
  );
}

/**
 * Dark two-level navigation for the dashboard: links, and groups (with or without their own
 * link) holding links. A group without a link is rendered as a section heading.
 */
export function Sidebar({ items, ariaLabel, loading = false, externalLabel }: SidebarProps) {
  const pathname = usePathname();

  if (loading) {
    return (
      <div aria-busy="true" className="space-y-2 px-3">
        {[0, 1, 2, 3, 4].map((index) => (
          <Skeleton key={index} className="h-9 bg-white/10 [--shimmer:rgb(255_255_255/0.08)]" />
        ))}
      </div>
    );
  }

  return (
    <nav aria-label={ariaLabel} className="px-3">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.key}>
            {item.href ? (
              <SidebarLink item={item} pathname={pathname} externalLabel={externalLabel} />
            ) : (
              <p className="mt-6 mb-2 flex items-center gap-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {item.label}
              </p>
            )}
            {item.children && item.children.length > 0 && (
              <ul className={cn('space-y-0.5', item.href && 'mt-0.5')}>
                {item.children.map((child) => (
                  <li key={child.key}>
                    <SidebarLink
                      item={child}
                      pathname={pathname}
                      externalLabel={externalLabel}
                      nested={Boolean(item.href)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
