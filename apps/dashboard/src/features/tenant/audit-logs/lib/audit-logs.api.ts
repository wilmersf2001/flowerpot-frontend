import { apiClient, unwrapEnvelope, unwrapPaginated } from "@repo/api-client";
import type { Paginated } from "@repo/types";
import { buildListParams } from "@/features/_shared/list-params";
import type { AuditLogFilters, AuditLogListParams, AuditLogRow } from "./audit-logs.types";

const ENDPOINT = "/audit-logs";

async function list(params: AuditLogListParams = {}): Promise<Paginated<AuditLogRow>> {
  const { data } = await apiClient.get<unknown>(ENDPOINT, { params: buildListParams(params, 20) });
  return unwrapPaginated<AuditLogRow>(data);
}

async function filters(): Promise<AuditLogFilters> {
  const { data } = await apiClient.get<unknown>(`${ENDPOINT}/filters`);
  return unwrapEnvelope<AuditLogFilters>(data);
}

export const auditLogsApi = { list, filters };
