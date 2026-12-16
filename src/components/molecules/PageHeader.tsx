import type { ReactNode } from 'react';
import { Heading, Text } from '../atoms/Typography';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Primary page actions on the right (e.g. "Add user"). */
  actions?: ReactNode;
}

/** Title block at the top of every dashboard page. */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <Heading level={1}>{title}</Heading>
        {subtitle && (
          <Text tone="muted" size="sm" className="max-w-3xl">
            {subtitle}
          </Text>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
