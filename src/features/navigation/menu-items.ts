import { isIconName } from '@/components/atoms';
import type { NavigationItem } from '@/components/organisms';
import { isExternalHref, isSafeMenuHref } from '@/lib/safe-url';
import type { MenuNode } from './navigation.types';

/** Server data is not trusted: apart from id/code, any field may be missing at runtime. */
type UntrustedMenuNode = Partial<MenuNode> & Pick<MenuNode, 'id' | 'code'>;

/** Label in the current language, falling back to another language and finally the code. */
export function pickLabel(
  labels: Partial<Record<string, string>>,
  locale: string,
  fallback: string,
): string {
  const label =
    labels[locale] ??
    Object.values(labels).find((value) => value !== undefined && value.trim().length > 0);
  const trimmed = label?.trim();
  // An empty label also falls back to the code.
  return trimmed !== undefined && trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Converts menu nodes from the API into renderable items — defensively:
 *  - unsafe link targets are dropped (javascript:, //host, ...), so is the "external" flag
 *    sent by the server: it is derived from the validated href instead;
 *  - unknown icon names are ignored;
 *  - a group without a (safe) link and without children is removed.
 */
export function toNavigationItems(
  nodes: readonly UntrustedMenuNode[],
  locale: string,
): NavigationItem[] {
  return nodes.flatMap((node): NavigationItem[] => {
    const href = isSafeMenuHref(node.path ?? null) ? (node.path ?? undefined) : undefined;
    const children = toNavigationItems(node.children ?? [], locale);
    if (!href && children.length === 0) {
      return [];
    }
    return [
      {
        key: node.id,
        label: pickLabel(node.labels ?? {}, locale, node.code),
        href,
        external: href ? isExternalHref(href) : false,
        icon: isIconName(node.icon) ? node.icon : undefined,
        children: children.length > 0 ? children : undefined,
      },
    ];
  });
}

/** Flat list of every link (groups expanded), e.g. for quick links on the dashboard. */
export function flattenLinks(items: readonly NavigationItem[]): NavigationItem[] {
  return items.flatMap((item) => [
    ...(item.href ? [{ ...item, children: undefined }] : []),
    ...flattenLinks(item.children ?? []),
  ]);
}
