// 1. Role
export const Role = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  BRANCH_ADMIN: 'BRANCH_ADMIN',
  COMPLIANCE_OFFICER: 'COMPLIANCE_OFFICER',
  VIEWER: 'VIEWER',
} as const;
export type Role = typeof Role[keyof typeof Role];

// 2. DocumentType
export const DocumentType = {
  CD_LICENSE: 'CD_LICENSE',
  FIRE_SYSTEM_CERT: 'FIRE_SYSTEM_CERT',
  VISIT_REPORT: 'VISIT_REPORT',
  OTHER: 'OTHER',
} as const;
export type DocumentType = typeof DocumentType[keyof typeof DocumentType];

// 3. DocumentStatus
export const DocumentStatus = {
  VALID: 'VALID',
  EXPIRING: 'EXPIRING',
  EXPIRED: 'EXPIRED',
} as const;
export type DocumentStatus = typeof DocumentStatus[keyof typeof DocumentStatus];

// 4. VisitType
export const VisitType = {
  ROUTINE: 'ROUTINE',
  LICENSE_RENEWAL: 'LICENSE_RENEWAL',
  EMERGENCY: 'EMERGENCY',
  FOLLOW_UP: 'FOLLOW_UP',
} as const;
export type VisitType = typeof VisitType[keyof typeof VisitType];

// 5. VisitStatus
export const VisitStatus = {
  SCHEDULED: 'SCHEDULED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  OVERDUE: 'OVERDUE',
} as const;
export type VisitStatus = typeof VisitStatus[keyof typeof VisitStatus];

// 6. Severity
export const Severity = {
  CRITICAL: 'CRITICAL',
  MEDIUM: 'MEDIUM',
  MINOR: 'MINOR',
} as const;
export type Severity = typeof Severity[keyof typeof Severity];

// 7. FindingStatus
export const FindingStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  CLOSED: 'CLOSED',
} as const;
export type FindingStatus = typeof FindingStatus[keyof typeof FindingStatus];

// 8. NotificationChannel
export const NotificationChannel = {
  PUSH: 'PUSH',
  SMS: 'SMS',
  EMAIL: 'EMAIL',
  WHATSAPP: 'WHATSAPP',
} as const;
export type NotificationChannel = typeof NotificationChannel[keyof typeof NotificationChannel];

// 9. NotificationStatus
export const NotificationStatus = {
  SENT: 'SENT',
  FAILED: 'FAILED',
  PENDING: 'PENDING',
} as const;
export type NotificationStatus = typeof NotificationStatus[keyof typeof NotificationStatus];
