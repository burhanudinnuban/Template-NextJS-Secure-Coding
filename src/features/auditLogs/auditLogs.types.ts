/** Mirrors the backend `AuditActorDto` (users are soft-deleted: the name survives). */
export interface AuditActor {
  id: string;
  email: string;
  fullName: string;
  deleted: boolean;
}

/** Mirrors the backend `AuditLogResponseDto`. */
export interface AuditLog {
  id: string;
  action: string;
  actorId: string | null;
  actor: AuditActor | null;
  targetType: string | null;
  targetId: string | null;
  ip: string | null;
  userAgent: string | null;
  requestId: string | null;
  metadata: Record<string, unknown>;
  /** Part of the tamper-evident chain (false: written before sealing existed). */
  sealed: boolean;
  createdAt: string;
}

/** Filter form values ('' = no filter). `from`/`to` are `datetime-local` values (local time). */
export interface AuditLogFilters {
  action: string;
  actorId: string;
  targetType: string;
  targetId: string;
  ip: string;
  from: string;
  to: string;
}

/** Mirrors the backend `AuditIntegrityReportDto`. */
export interface AuditIntegrityReport {
  valid: boolean;
  sealedRecords: number;
  unsealedRecords: number;
  firstBrokenRecord: { id: string; seq: string; reason: 'chain-link' | 'content' } | null;
  /** Seal of the newest record: keep a copy elsewhere to also detect a removed tail. */
  headHash: string | null;
  verifiedAt: string;
}

export interface AuditLogsQuery {
  page: number;
  limit: number;
}

/** Mirrors the backend `AuditAction` enum (the filter options). */
export const AUDIT_ACTIONS = [
  'auth.login.success',
  'auth.login.failed',
  'auth.login.locked',
  'auth.logout',
  'auth.logout-all',
  'auth.refresh-token.reused',
  'auth.password.changed',
  'auth.password.reset-requested',
  'auth.password.reset',
  'auth.session.revoked',
  'auth.profile.updated',
  'auth.mfa.enabled',
  'auth.mfa.disabled',
  'auth.mfa.failed',
  'auth.mfa.recovery-code-used',
  'auth.mfa.recovery-codes-regenerated',
  'user.created',
  'user.updated',
  'user.deleted',
  'user.mfa.reset',
  'file.uploaded',
  'file.downloaded',
  'file.deleted',
  'file.malware-detected',
  'role.created',
  'role.updated',
  'role.deleted',
  'menu.created',
  'menu.updated',
  'menu.deleted',
  'ip-whitelist.created',
  'ip-whitelist.updated',
  'ip-whitelist.deleted',
  'audit.exported',
  'security-alert.updated',
] as const;

export const AUDIT_TARGET_TYPES = [
  'user',
  'role',
  'menu',
  'file',
  'ip-whitelist',
  'security-alert',
] as const;
