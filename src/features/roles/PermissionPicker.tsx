'use client';

import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/atoms';
import { CheckboxField } from '@/components/molecules';
import type { PermissionGroup } from './roles.types';

export interface PermissionPickerProps {
  groups: PermissionGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  /**
   * Permissions the current user may grant (their own). Others — and superadmin-only
   * permissions, which no role can be given — are shown disabled.
   */
  grantable: ReadonlySet<string>;
  disabled?: boolean;
}

/** Permission checkboxes grouped per module (1 column on phones, 2 from tablets up). */
export function PermissionPicker({
  groups,
  value,
  onChange,
  grantable,
  disabled = false,
}: PermissionPickerProps) {
  const t = useTranslations('roles.form');
  const selected = new Set(value);
  const canGrant = (permission: PermissionGroup['permissions'][number]) =>
    !permission.superadminOnly && grantable.has(permission.code);

  const toggle = (codes: string[], checked: boolean) => {
    const next = new Set(selected);
    codes.forEach((code) => (checked ? next.add(code) : next.delete(code)));
    onChange([...next]);
  };

  return (
    <div className="grid gap-3 tablet:grid-cols-2">
      {groups.map((group) => {
        const editable = group.permissions.filter(canGrant).map((p) => p.code);
        const selectedCount = group.permissions.filter((p) => selected.has(p.code)).length;
        const allSelected = editable.length > 0 && editable.every((code) => selected.has(code));
        const someSelected = !allSelected && editable.some((code) => selected.has(code));
        return (
          <fieldset key={group.group} className="rounded-lg border border-line">
            <legend className="sr-only">{group.label}</legend>
            <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-muted px-3 py-2.5">
              <p className="text-sm font-semibold text-fg" aria-hidden="true">
                {group.label}
                <span className="ml-2 text-xs font-normal text-fg-muted">
                  {selectedCount}/{group.permissions.length}
                </span>
              </p>
              <label className="flex items-center gap-1.5 text-xs text-fg-muted">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={disabled || editable.length === 0}
                  onChange={(event) => toggle(editable, event.target.checked)}
                />
                {t('selectAll')}
              </label>
            </div>
            <div className="space-y-3 p-3">
              {group.permissions.map((permission) => {
                const grantableHere = canGrant(permission);
                return (
                  <CheckboxField
                    key={permission.code}
                    id={`permission-${permission.code}`}
                    label={permission.label}
                    hint={
                      <>
                        <code>{permission.code}</code>
                        {permission.superadminOnly
                          ? ` · ${t('superadminOnly')}`
                          : !grantableHere && ` · ${t('notGrantable')}`}
                      </>
                    }
                    checked={selected.has(permission.code)}
                    disabled={disabled || !grantableHere}
                    onChange={(event) => toggle([permission.code], event.target.checked)}
                  />
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
