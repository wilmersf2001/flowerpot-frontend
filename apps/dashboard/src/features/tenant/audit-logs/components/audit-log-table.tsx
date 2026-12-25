"use client";

import { Eye } from "lucide-react";
import {
  DataTable,
  EM_DASH,
  RowActions,
  StatusBadge,
  formatDateTime,
  type Column,
  type DataTablePagination,
  type StatusMap,
} from "@/features/_shared";
import type { AuditLogRow } from "../lib/audit-logs.types";

const ACTION_TONES: StatusMap = {
  created: { label: "Registró", tone: "success" },
  updated: { label: "Editó", tone: "info" },
  deleted: { label: "Eliminó", tone: "danger" },
  restored: { label: "Restauró", tone: "success" },
  login: { label: "Ingresó", tone: "neutral" },
  logout: { label: "Cerró sesión", tone: "neutral" },
  login_failed: { label: "Ingreso fallido", tone: "danger" },
  downloaded: { label: "Descargó", tone: "warning" },
  system: { label: "Automático", tone: "neutral" },
};

const columns: Column<AuditLogRow>[] = [
  {
    key: "created_at",
    header: "Fecha y hora",
    cell: (row) => (
      <span className="whitespace-nowrap tabular-nums text-muted-foreground">
        {formatDateTime(row.created_at, { dateStyle: "short", timeStyle: "medium" })}
      </span>
    ),
  },
  {
    key: "user",
    header: "Usuario",
    cell: (row) => (
      <div className="flex flex-col">
        <span className="font-medium">{row.user.name}</span>
        {row.user.email ? <span className="text-xs text-muted-foreground">{row.user.email}</span> : null}
      </div>
    ),
  },
  {
    key: "action",
    header: "Acción",
    cell: (row) => (
      <div className="flex flex-col gap-1">
        <span>{row.description || EM_DASH}</span>
        <span className="text-xs text-muted-foreground">{row.module_label}</span>
      </div>
    ),
  },
  {
    key: "type",
    header: "Tipo",
    cell: (row) => <StatusBadge value={row.action} map={ACTION_TONES} />,
  },
  {
    key: "branch",
    header: "Sede",
    cell: (row) => <span className="text-muted-foreground">{row.branch?.name ?? EM_DASH}</span>,
  },
];

export function AuditLogTable({
  rows,
  isLoading,
  emptyMessage,
  pagination,
  onViewAction,
}: {
  rows: AuditLogRow[];
  isLoading: boolean;
  emptyMessage: string;
  pagination: DataTablePagination;
  onViewAction: (row: AuditLogRow) => void;
}) {
  return (
    <DataTable
      columns={columns}
      rows={rows}
      isLoading={isLoading}
      emptyMessage={emptyMessage}
      pagination={pagination}
      rowActions={(row) => (
        <RowActions
          label={`Acciones del registro ${row.id}`}
          actions={[{ label: "Ver detalle", icon: Eye, onSelect: () => onViewAction(row) }]}
        />
      )}
    />
  );
}
