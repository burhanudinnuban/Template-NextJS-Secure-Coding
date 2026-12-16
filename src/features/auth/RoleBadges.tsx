import { Badge } from '@/components/atoms';
import type { RoleSummary } from './types';

/** Roles as badges; the system role `admin` is highlighted. */
export function RoleBadges({
  roles,
  emptyLabel = '—',
}: {
  roles: RoleSummary[];
  emptyLabel?: string;
}) {
  if (roles.length === 0) {
    return <span className="text-sm text-fg-subtle">{emptyLabel}</span>;
  }
  return (
    <span className="flex flex-wrap gap-1">
      {roles.map((role) => (
        <Badge key={role.id} tone={role.code === 'admin' ? 'info' : 'neutral'}>
          {role.name}
        </Badge>
      ))}
    </span>
  );
}
