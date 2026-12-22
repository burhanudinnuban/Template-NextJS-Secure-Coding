'use client';

import { CheckboxField } from '@/components/molecules';
import type { RoleSummary } from './users.types';

export interface RoleCheckboxesProps {
  idPrefix: string;
  roles: RoleSummary[];
  value: string[];
  onChange: (value: string[]) => void;
}

/** Role choices as tiles: one column on phones, two from tablets up. */
export function RoleCheckboxes({ idPrefix, roles, value, onChange }: RoleCheckboxesProps) {
  return (
    <div className="grid gap-2 tablet:grid-cols-2">
      {roles.map((role) => (
        <CheckboxField
          key={role.id}
          tile
          id={`${idPrefix}-${role.id}`}
          label={role.name}
          hint={<code>{role.code}</code>}
          checked={value.includes(role.id)}
          onChange={(event) =>
            onChange(
              event.target.checked ? [...value, role.id] : value.filter((id) => id !== role.id),
            )
          }
        />
      ))}
    </div>
  );
}
