'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button, Icon, isIconName, Label, MENU_ICON_NAMES } from '@/components/atoms';
import { Alert, CheckboxField, FormActions, FormField, SelectField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { pickLabel } from '../navigation/menu-items';
import { createMenuSchema, type MenuFormValues } from './menus.schemas';
import { saveRequested, selectMenuSaveState, selectMenusState } from './menus.slice';
import type { CreateMenuPayload, Menu, MenuArea, UpdateMenuPayload } from './menus.types';

export interface MenuFormProps {
  /** `null` = create a new menu in `area`. */
  menu: Menu | null;
  area: MenuArea;
  onCancel: () => void;
}

export function MenuForm({ menu, area, onCancel }: MenuFormProps) {
  const t = useTranslations('menus.form');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, roleOptions, permissionGroups } = useAppSelector(selectMenusState);
  const { submitting, error } = useAppSelector(selectMenuSaveState);

  const isDashboard = area === 'dashboard';
  const locked = menu?.isSystem ?? false;
  const hasChildren = menu !== null && items.some((item) => item.parentId === menu.id);

  // A menu can only be placed under a top-level menu of the same area (max. 2 levels).
  const parentOptions = items
    .filter((item) => item.area === area && !item.parentId && item.id !== menu?.id)
    .map((item) => ({ value: item.id, label: pickLabel(item.labels, locale, item.code) }));

  const permissionOptions = permissionGroups.flatMap((group) =>
    group.permissions.map((permission) => ({
      value: permission.code,
      label: `${group.label} — ${permission.label}`,
    })),
  );

  const schema = useMemo(
    () => createMenuSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: menu?.code ?? '',
      area,
      parentId: menu?.parentId ?? '',
      labelId: menu?.labels.id ?? '',
      labelEn: menu?.labels.en ?? '',
      path: menu?.path ?? '',
      icon: menu?.icon && isIconName(menu.icon) ? (menu.icon as MenuFormValues['icon']) : '',
      sortOrder: menu?.sortOrder ?? 0,
      isActive: menu?.isActive ?? true,
      visibleToAll: menu?.visibleToAll ?? false,
      roleIds: menu?.roles.map((role) => role.id) ?? [],
      requiredPermission: menu?.requiredPermission ?? '',
    },
  });
  const [icon, visibleToAll] = useWatch({ control, name: ['icon', 'visibleToAll'] });

  const onSubmit = (values: MenuFormValues) => {
    const common = {
      labels: { id: values.labelId, en: values.labelEn },
      icon: values.icon || null,
      sortOrder: values.sortOrder,
      isActive: values.isActive,
      ...(isDashboard && { visibleToAll: values.visibleToAll, roleIds: values.roleIds }),
    };
    // Fields that cannot change on a built-in menu are not sent at all.
    const structural = locked
      ? {}
      : {
          parentId: values.parentId || null,
          path: values.path || null,
          ...(isDashboard && { requiredPermission: values.requiredPermission || null }),
        };
    if (menu === null) {
      const payload: CreateMenuPayload = {
        code: values.code,
        area,
        parentId: values.parentId || null,
        path: values.path || null,
        ...common,
        ...structural,
      };
      dispatch(saveRequested({ id: null, payload }));
    } else {
      const payload: UpdateMenuPayload = { ...common, ...structural };
      dispatch(saveRequested({ id: menu.id, payload }));
    }
  };

  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {locked && <Alert variant="info">{t('systemNotice')}</Alert>}
      {!isDashboard && <Alert variant="info">{t('publicNotice')}</Alert>}

      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField
          id="menu-code"
          label={t('code')}
          hint={menu ? t('codeLocked') : t('codeHint')}
          required
          disabled={menu !== null}
          autoComplete="off"
          spellCheck={false}
          error={errors.code?.message}
          {...register('code')}
        />
        <SelectField
          id="menu-parent"
          label={t('parent')}
          disabled={locked || hasChildren}
          hint={hasChildren ? t('parentHasChildren') : undefined}
          options={[{ value: '', label: t('noParent') }, ...parentOptions]}
          {...register('parentId')}
        />
        <FormField
          id="menu-label-id"
          label={t('labelId')}
          required
          autoComplete="off"
          error={errors.labelId?.message}
          {...register('labelId')}
        />
        <FormField
          id="menu-label-en"
          label={t('labelEn')}
          required
          autoComplete="off"
          error={errors.labelEn?.message}
          {...register('labelEn')}
        />
        <div className="tablet:col-span-2">
          <FormField
            id="menu-path"
            label={t('path')}
            hint={t('pathHint')}
            disabled={locked}
            autoComplete="off"
            spellCheck={false}
            error={errors.path?.message}
            {...register('path')}
          />
        </div>
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <SelectField
              id="menu-icon"
              label={t('icon')}
              options={[
                { value: '', label: t('noIcon') },
                ...MENU_ICON_NAMES.map((name) => ({ value: name, label: name })),
              ]}
              {...register('icon')}
            />
          </div>
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-muted text-fg-soft"
          >
            {icon ? <Icon name={icon} /> : null}
          </span>
        </div>
        <FormField
          id="menu-order"
          type="number"
          min={0}
          max={9999}
          label={t('sortOrder')}
          hint={t('sortOrderHint')}
          error={errors.sortOrder?.message}
          {...register('sortOrder', { valueAsNumber: true })}
        />
      </div>

      <CheckboxField id="menu-active" tile label={t('isActive')} {...register('isActive')} />

      {isDashboard && (
        <fieldset className="space-y-4 rounded-lg border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-fg">{t('visibility')}</legend>
          <CheckboxField
            id="menu-visible-all"
            label={t('visibleToAll')}
            hint={t('visibleToAllHint')}
            {...register('visibleToAll')}
          />
          <div className="space-y-2">
            <Label>{t('roles')}</Label>
            <Controller
              control={control}
              name="roleIds"
              render={({ field }) => (
                <div className="grid gap-2 tablet:grid-cols-2">
                  {roleOptions.map((role) => (
                    <CheckboxField
                      key={role.id}
                      tile
                      id={`menu-role-${role.id}`}
                      label={role.name}
                      hint={<code>{role.code}</code>}
                      disabled={visibleToAll}
                      checked={field.value.includes(role.id)}
                      onChange={(event) =>
                        field.onChange(
                          event.target.checked
                            ? [...field.value, role.id]
                            : field.value.filter((id) => id !== role.id),
                        )
                      }
                    />
                  ))}
                </div>
              )}
            />
          </div>
          <SelectField
            id="menu-permission"
            label={t('requiredPermission')}
            hint={t('requiredPermissionHint')}
            disabled={locked}
            options={[{ value: '', label: t('noPermission') }, ...permissionOptions]}
            {...register('requiredPermission')}
          />
        </fieldset>
      )}

      <FormActions sticky>
        <Button variant="secondary" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button type="submit" loading={submitting}>
          {tCommon('save')}
        </Button>
      </FormActions>
    </form>
  );
}
