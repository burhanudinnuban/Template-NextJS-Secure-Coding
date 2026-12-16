/** Mirrors the backend `IpWhitelistEntryResponseDto`. */
export interface IpWhitelistEntry {
  id: string;
  /** Canonical network, e.g. `203.0.113.0/24` or `198.51.100.7/32`. */
  cidr: string;
  label: string;
  description: string | null;
  isActive: boolean;
  /** ISO date-time, or null = no expiry. */
  expiresAt: string | null;
  /** The expiry time has passed (the entry no longer grants access). */
  expired: boolean;
  createdAt: string;
  updatedAt: string;
}

/** How the current request was allowed (`null` = no longer allowed). */
export type IpAccessSource = 'master' | 'database' | 'disabled';

/** `GET /ip-whitelist/current` */
export interface CurrentIpAccess {
  ip: string | null;
  enabled: boolean;
  source: IpAccessSource | null;
  /** IP_WHITELIST_MASTER from the server environment — read-only. */
  master: string[];
}

export interface IpWhitelistQuery {
  page: number;
  limit: number;
  search: string;
}

export interface IpWhitelistPayload {
  cidr: string;
  label: string;
  description: string | null;
  isActive: boolean;
  /** ISO date-time with time zone, or null = no expiry. */
  expiresAt: string | null;
}
