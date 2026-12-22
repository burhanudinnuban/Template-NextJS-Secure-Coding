import { Badge } from '@/components/atoms';
import type { RoleSummary } from './auth.types';

const TONES: Record<string, 'warning' | 'info'> = { superadmin: 'warning', admin: 'info' };

/** Roles as badges; the system roles `superadmin` and `admin` are highlighted (display only). */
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
        <Badge key={role.id} tone={TONES[role.code] ?? 'neutral'}>
          {role.name}
        </Badge>
      ))}
    </span>
  );
}
