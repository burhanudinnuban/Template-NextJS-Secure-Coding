'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/atoms';

export interface ToastItem {
  id: string;
  tone: 'success' | 'error' | 'info';
  message: string;
  /** Small print, e.g. the request id for support. */
  footer?: string;
}

export interface ToasterProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  dismissLabel: string;
  regionLabel: string;
}

const TONES: Record<ToastItem['tone'], { icon: IconName; color: string }> = {
  success: { icon: 'check-circle', color: 'text-emerald-500' },
  error: { icon: 'x-circle', color: 'text-red-500' },
  info: { icon: 'info', color: 'text-brand-500' },
};

/** Errors stay longer so they can be read (and the request id copied). */
const DURATION_MS = { success: 4000, info: 5000, error: 8000 };

function Toast({
  toast,
  onDismiss,
  dismissLabel,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  dismissLabel: string;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), DURATION_MS[toast.tone]);
    return () => clearTimeout(timer);
  }, [toast.id, toast.tone, onDismiss]);

  const { icon, color } = TONES[toast.tone];
  return (
    <li className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-lg ring-1 ring-fg/5">
      <Icon name={icon} className={cn('mt-px', color)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg">{toast.message}</p>
        {toast.footer && <p className="mt-1 text-xs text-fg-muted">{toast.footer}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={dismissLabel}
        className="-m-1 rounded-md p-1 text-fg-subtle hover:bg-surface-hover hover:text-fg-soft focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        <Icon name="close" size={16} />
      </button>
    </li>
  );
}

/**
 * Short-lived notifications (bottom right). The live region announces new messages to
 * screen readers. Messages are rendered as text — never as HTML.
 */
export function Toaster({ toasts, onDismiss, dismissLabel, regionLabel }: ToasterProps) {
  return (
    <section
      aria-label={regionLabel}
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end tablet:inset-x-auto tablet:right-6 tablet:bottom-6"
    >
      <ol className="flex w-full flex-col gap-2 tablet:w-96">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={onDismiss} dismissLabel={dismissLabel} />
        ))}
      </ol>
    </section>
  );
}
