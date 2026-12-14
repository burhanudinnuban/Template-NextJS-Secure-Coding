import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn('rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200', className)}
      {...props}
    />
  );
}
