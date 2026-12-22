import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/atoms';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: ReactNode;
  /** Small print, e.g. the request id to give to support. */
  footer?: ReactNode;
  className?: string;
}

const VARIANTS: Record<NonNullable<AlertProps['variant']>, { box: string; icon: IconName }> = {
  info: { box: 'border-accent-line bg-accent-soft text-fg [&_svg]:text-accent', icon: 'info' },
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-900 [&_svg]:text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100 dark:[&_svg]:text-emerald-400',
    icon: 'check-circle',
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 text-amber-900 [&_svg]:text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100 dark:[&_svg]:text-amber-400',
    icon: 'alert-triangle',
  },
  error: {
    box: 'border-red-200 bg-red-50 text-red-900 [&_svg]:text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-100 dark:[&_svg]:text-red-400',
    icon: 'alert-circle',
  },
};

/** Messages are rendered as text (React escapes them) — never as HTML. */
export function Alert({ variant = 'info', title, children, footer, className }: AlertProps) {
  const isUrgent = variant === 'error' || variant === 'warning';
  const { box, icon } = VARIANTS[variant];
  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-lg border p-3 text-sm', box, className)}
    >
      <Icon name={icon} size={18} className="mt-px" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
        {footer && <p className="text-xs opacity-75">{footer}</p>}
      </div>
    </div>
  );
}
