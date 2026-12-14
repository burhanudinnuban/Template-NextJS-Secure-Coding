import type { ReactNode } from 'react';

export interface DashboardTemplateProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

/** Page layout for authenticated pages: header on top, navigation left, content right. */
export function DashboardTemplate({ header, sidebar, children }: DashboardTemplateProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      {header}
      <div className="flex flex-1">
        {sidebar}
        <main className="flex-1 overflow-x-hidden p-6">
          <div className="mx-auto max-w-6xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
