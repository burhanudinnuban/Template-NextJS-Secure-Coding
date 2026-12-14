import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: ReactNode;
  /** Small print, e.g. the request id to give to support. */
  footer?: ReactNode;
  className?: string;
}

const VARIANTS = {
  info: 'bg-brand-50 text-brand-800 ring-brand-200',
  success: 'bg-green-50 text-green-800 ring-green-200',
  warning: 'bg-amber-50 text-amber-900 ring-amber-200',
  error: 'bg-red-50 text-red-800 ring-red-200',
};

/** Messages are rendered as text (React escapes them) — never as HTML. */
export function Alert({ variant = 'info', title, children, footer, className }: AlertProps) {
  const isUrgent = variant === 'error' || variant === 'warning';
  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      className={cn('rounded-md p-3 text-sm ring-1 ring-inset', VARIANTS[variant], className)}
    >
      {title && <p className="font-semibold">{title}</p>}
      <div>{children}</div>
      {footer && <p className="mt-1 text-xs opacity-75">{footer}</p>}
    </div>
  );
}
