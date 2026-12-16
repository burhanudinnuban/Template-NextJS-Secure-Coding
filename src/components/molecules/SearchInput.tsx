import { cn } from '@/lib/utils';
import { Icon } from '../atoms/Icon';
import { Input, type InputProps } from '../atoms/Input';

export interface SearchInputProps extends Omit<InputProps, 'type'> {
  /** Accessible name (there is no visible label). */
  'aria-label': string;
  /** Applied to the wrapper (use it for width). */
  className?: string;
}

/** Search box with a magnifier icon, for table toolbars. */
export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Icon
        name="search"
        size={16}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-subtle"
      />
      <Input type="search" maxLength={100} className="h-9 pl-9" {...props} />
    </div>
  );
}
