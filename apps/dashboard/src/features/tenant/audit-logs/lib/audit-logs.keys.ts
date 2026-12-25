import type { AuditLogListParams } from "./audit-logs.types";

/** Fábrica de query-keys del registro de actividad. */
export const auditLogKeys = {
  all: ["audit-logs"] as const,
  lists: () => [...auditLogKeys.all, "list"] as const,
  list: (params: AuditLogListParams) => [...auditLogKeys.lists(), params] as const,
  filters: () => [...auditLogKeys.all, "filters"] as const,
};
