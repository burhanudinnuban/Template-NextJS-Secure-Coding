'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

export interface SidebarItem {
  href: string;
  label: string;
}

export interface SidebarProps {
  items: SidebarItem[];
  ariaLabel: string;
}

export function Sidebar({ items, ariaLabel }: SidebarProps) {
  const pathname = usePathname();
  return (
    <nav aria-label={ariaLabel} className="w-60 shrink-0 border-r border-slate-200 bg-white p-4">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-md px-3 py-2 text-sm font-medium',
                  active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100',
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
