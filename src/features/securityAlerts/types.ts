export const ALERT_SEVERITIES = ['critical', 'high', 'medium', 'low'] as const;
export type AlertSeverity = (typeof ALERT_SEVERITIES)[number];

export const ALERT_STATUSES = ['open', 'acknowledged', 'resolved'] as const;
export type AlertStatus = (typeof ALERT_STATUSES)[number];

export type AlertSubjectType = 'ip' | 'user' | 'account' | 'system';

/** Mirrors the backend `SecurityAlertResponseDto`. */
export interface SecurityAlert {
  id: string;
  /** Detection rule id, e.g. `auth.brute-force`. */
  rule: string;
  severity: AlertSeverity;
  status: AlertStatus;
  subjectType: AlertSubjectType;
  /** IP address, user id, e-mail hash or `global`. */
  subject: string;
  /** E-mail of the user when the subject is a user. */
  subjectLabel: string | null;
  /** Evidence collected by the detector (route, counts, request id...). */
  details: Record<string, unknown>;
  occurrences: number;
  firstSeenAt: string;
  lastSeenAt: string;
  handledBy: string | null;
  handledByName: string | null;
  handledAt: string | null;
  note: string | null;
}

/** Mirrors the backend `SecurityAlertSummaryDto` (alerts that are not resolved). */
export interface SecurityAlertSummary {
  active: number;
  open: number;
  bySeverity: Record<AlertSeverity, number>;
}

/** `active` = open + acknowledged. */
export type AlertStatusFilter = 'active' | 'all' | AlertStatus;

export interface SecurityAlertsQuery {
  page: number;
  limit: number;
  status: AlertStatusFilter;
  severity: '' | AlertSeverity;
}

export interface AlertUpdatePayload {
  status: 'acknowledged' | 'resolved';
  /** Empty string clears the note. */
  note?: string;
}

/** Rules of the backend detector (names and explanations are translated). */
export const DETECTION_RULE_IDS = [
  'auth.brute-force',
  'auth.password-spraying',
  'auth.account-locked',
  'auth.mfa-brute-force',
  'auth.token-reuse',
  'auth.recovery-code-used',
  'access.denied-burst',
  'recon.not-found-burst',
  'network.blocked-ip',
  'traffic.rate-limited',
  'system.error-spike',
  'files.malware-upload',
  'admin.sensitive-change',
] as const;
