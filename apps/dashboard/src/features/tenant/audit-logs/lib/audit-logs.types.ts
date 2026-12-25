import type { BaseListParams } from "@/features/_shared/list-params";

export interface AuditLogChange {
  field: string;
  label: string;
  from: string | null;
  to: string | null;
}

export interface AuditLogRow {
  id: number;
  created_at: string;
  user: { id: number | null; name: string; email: string | null };
  branch: { id: number; name: string } | null;
  module: string | null;
  module_label: string;
  action: string;
  action_label: string;
  description: string | null;
  changes: AuditLogChange[];
  ip_address: string | null;
  user_agent: string | null;
}

export interface AuditLogListParams extends BaseListParams {
  user_id?: string;
  branch_id?: string;
  module?: string;
  action?: string;
  from?: string;
  to?: string;
}

export interface AuditLogOption {
  value: string;
  label: string;
}

export interface AuditLogFilters {
  users: { id: number; name: string }[];
  branches: { id: number; name: string }[];
  modules: AuditLogOption[];
  actions: AuditLogOption[];
}
