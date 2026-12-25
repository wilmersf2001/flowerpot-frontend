import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { auditLogsApi } from "./audit-logs.api";
import { auditLogKeys } from "./audit-logs.keys";
import type { AuditLogListParams } from "./audit-logs.types";

export const AUDIT_LOG_PERMISSION = "audit_log.view";

/**
 * Registro de actividad paginado. No usa la sede del selector global: el dueño
 * lo revisa consolidado y filtra por sede si quiere (el backend limita a cada
 * quien a sus sedes).
 */
export function useAuditLogs(params: AuditLogListParams) {
  return useQuery({
    queryKey: auditLogKeys.list(params),
    queryFn: () => auditLogsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Opciones de los filtros (usuarios, sedes, módulos y tipos de acción). */
export function useAuditLogFilters() {
  return useQuery({
    queryKey: auditLogKeys.filters(),
    queryFn: () => auditLogsApi.filters(),
    staleTime: 60_000,
  });
}
