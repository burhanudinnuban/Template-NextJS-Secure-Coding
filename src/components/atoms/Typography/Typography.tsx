import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3;
}

const HEADING_STYLES = {
  1: 'text-2xl font-semibold tracking-tight text-slate-900',
  2: 'text-lg font-semibold text-slate-900',
  3: 'text-base font-semibold text-slate-900',
};

export function Heading({ level = 1, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn(HEADING_STYLES[level], className)} {...props} />;
}

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  tone?: 'default' | 'muted' | 'danger';
  size?: 'sm' | 'md';
}

const TONES = { default: 'text-slate-800', muted: 'text-slate-500', danger: 'text-red-600' };
const TEXT_SIZES = { sm: 'text-sm', md: 'text-base' };

export function Text({ tone = 'default', size = 'md', className, ...props }: TextProps) {
  return <p className={cn(TONES[tone], TEXT_SIZES[size], className)} {...props} />;
}
