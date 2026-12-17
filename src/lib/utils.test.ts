import { cn } from './utils';

describe('cn', () => {
  it('skips falsy values and flattens arrays/objects (clsx)', () => {
    expect(cn('a', false, null, undefined, ['b', { c: true, d: false }])).toBe('a b c');
  });

  it('lets a later Tailwind class win over an earlier one of the same kind', () => {
    expect(cn('h-10 px-3 text-sm', 'h-auto px-4')).toBe('text-sm h-auto px-4');
    expect(cn('bg-surface', 'bg-primary')).toBe('bg-primary');
  });

  it('keeps different kinds and device prefixes apart', () => {
    expect(cn('text-sm text-fg', 'p-5 tablet:p-6')).toBe('text-sm text-fg p-5 tablet:p-6');
  });

  it('knows the custom motion tokens from globals.css', () => {
    expect(cn('animate-pulse', 'animate-shimmer')).toBe('animate-shimmer');
    expect(cn('ease-out', 'ease-spring')).toBe('ease-spring');
  });
});
