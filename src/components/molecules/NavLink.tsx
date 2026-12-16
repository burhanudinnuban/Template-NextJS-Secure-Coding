import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export interface NavLinkProps {
  /** Must already be validated (see `isSafeMenuHref`) when it comes from data. */
  href: string;
  external?: boolean;
  className?: string;
  'aria-current'?: 'page';
  children: ReactNode;
}

/**
 * Internal paths use the locale-aware `Link`; external links open in a new tab WITHOUT
 * giving the opened page access to this window (`noopener noreferrer`, reverse tabnabbing).
 */
export function NavLink({ href, external = false, children, ...props }: NavLinkProps) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
