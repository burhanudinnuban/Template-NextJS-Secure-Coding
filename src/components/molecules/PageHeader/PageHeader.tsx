import { Heading, Text } from '../../atoms/Typography';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="space-y-1">
      <Heading level={1}>{title}</Heading>
      {subtitle && (
        <Text tone="muted" size="sm">
          {subtitle}
        </Text>
      )}
    </div>
  );
}
