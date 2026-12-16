import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3;
}

const HEADING_STYLES = {
  1: 'text-2xl font-semibold tracking-tight text-fg',
  2: 'text-base font-semibold text-fg',
  3: 'text-sm font-semibold text-fg',
};

export function Heading({ level = 1, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn(HEADING_STYLES[level], className)} {...props} />;
}

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  tone?: 'default' | 'muted' | 'danger';
  size?: 'sm' | 'md';
}

const TONES = { default: 'text-fg-soft', muted: 'text-fg-muted', danger: 'text-red-600' };
const TEXT_SIZES = { sm: 'text-sm', md: 'text-base' };

export function Text({ tone = 'default', size = 'md', className, ...props }: TextProps) {
  return <p className={cn(TONES[tone], TEXT_SIZES[size], className)} {...props} />;
}
