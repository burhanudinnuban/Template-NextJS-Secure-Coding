import type { ReactNode } from 'react';
import { Card } from '../../atoms/Card';
import { Heading, Text } from '../../atoms/Typography';
import { LanguageSwitcher } from '../../molecules/LanguageSwitcher';

export interface AuthTemplateProps {
  appName: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Page layout for unauthenticated pages (login, forgot password, ...). */
export function AuthTemplate({ appName, title, subtitle, children }: AuthTemplateProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <div className="flex justify-end p-4">
        <LanguageSwitcher className="w-40" />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm space-y-6">
          <p className="text-center text-xl font-bold text-brand-700">{appName}</p>
          <Card className="space-y-6">
            <div className="space-y-1">
              <Heading level={1} className="text-xl">
                {title}
              </Heading>
              {subtitle && (
                <Text tone="muted" size="sm">
                  {subtitle}
                </Text>
              )}
            </div>
            {children}
          </Card>
        </div>
      </main>
    </div>
  );
}
