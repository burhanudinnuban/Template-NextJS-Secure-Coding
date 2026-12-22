import { useAppSelector } from '@/store/hooks';
import { selectPermissionSet } from './auth.slice';

/** Pure helpers — easy to unit test and reused by hooks, gates and sagas. */
export function hasAllPermissions(held: ReadonlySet<string>, required: readonly string[]): boolean {
  return required.every((permission) => held.has(permission));
}

export function hasAnyPermission(held: ReadonlySet<string>, required: readonly string[]): boolean {
  return required.some((permission) => held.has(permission));
}

// ---------- React hooks ----------

/**
 * `true` when the current user holds ALL the given permissions.
 * UX only — use it to hide buttons the backend would refuse (403) anyway.
 *
 *   const canDelete = useHasPermission(PERMISSIONS.users.delete);
 */
export function useHasPermission(...required: string[]): boolean {
  return hasAllPermissions(useAppSelector(selectPermissionSet), required);
}

/** `true` when the current user holds AT LEAST ONE of the given permissions. */
export function useHasAnyPermission(...required: string[]): boolean {
  return hasAnyPermission(useAppSelector(selectPermissionSet), required);
}
