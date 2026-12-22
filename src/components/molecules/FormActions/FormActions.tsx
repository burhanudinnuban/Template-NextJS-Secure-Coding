import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface FormActionsProps {
  children: ReactNode;
  /** Inside a Modal: stays visible at the bottom while the form scrolls. */
  sticky?: boolean;
  className?: string;
}

/** Button row at the end of a form: secondary actions first, primary action last (right). */
export function FormActions({ children, sticky = false, className }: FormActionsProps) {
  return (
    <div
      className={cn(
        'flex flex-col-reverse gap-2 tablet:flex-row tablet:justify-end',
        sticky
          ? 'sticky -bottom-5 -mx-6 -mb-5 border-t border-line bg-surface/95 px-6 py-4 backdrop-blur'
          : 'pt-2',
        className,
      )}
    >
      {children}
    </div>
  );
}
