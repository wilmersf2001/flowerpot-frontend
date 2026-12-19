"use client";

import { Ban, MapPin, Pencil, RefreshCw } from "lucide-react";
import {
  DataTable,
  RowActions,
  StatusBadge,
  formatDate,
  EM_DASH,
  type Column,
  type DataTablePagination,
  type StatusMap,
} from "@/features/_shared";
import { useRecordDocuments } from "@/features/tenant/documents";
import { MembershipRow } from "../lib/memberships.types";

/** Días antes del vencimiento en que se avisa "Por vencer" en la tabla. */
const RENEW_SOON_DAYS = 7;

/** Vigente y a pocos días de vencer: conviene ofrecerle la renovación. */
function expiresSoon(row: MembershipRow): boolean {
  return (
    row.status === "active" &&
    row.has_started !== false &&
    row.days_remaining <= RENEW_SOON_DAYS
  );
}

/** Estado de la membresía -> tono y etiqueta del badge. */
const MEMBERSHIP_STATUS_MAP: StatusMap = {
  active: { label: "Activa", tone: "success" },
  pending: { label: "Pendiente", tone: "info" },
  cancelled: { label: "Cancelada", tone: "danger" },
  expired: { label: "Expirada", tone: "warning" },
};

const columns: Column<MembershipRow>[] = [
  {
    key: "member_name",
    header: "Socio",
    cell: (row) => (
      <span className="font-medium">{row.member_name || row.member_id}</span>
    ),
  },
  {
    key: "plan_name",
    header: "Plan",
    cell: (row) => (
      <span className="text-muted-foreground">{row.plan_name}</span>
    ),
  },
  {
    key: "plan_price_formatted",
    header: "Precio",
    cell: (row) => (
      <span className="text-muted-foreground">
        {row.plan_price_formatted || EM_DASH}
      </span>
    ),
  },
  {
    key: "vigencia",
    header: "Vigencia",
    cell: (row) => (
      <span className="text-muted-foreground tabular-nums">
        {formatDate(row.starts_at)} – {formatDate(row.ends_at)}
      </span>
    ),
  },
  {
    key: "days_remaining",
    header: "Días restantes",
    cell: (row) => (
      <span className="text-muted-foreground tabular-nums">
        {row.is_expired ? EM_DASH : row.days_remaining}
        {/* Pagada pero aún no empieza: el check-in la rechaza hasta esa fecha. */}
        {row.status === "active" && row.has_started === false ? (
          <span className="block text-xs">Empieza el {formatDate(row.starts_at)}</span>
        ) : null}
      </span>
    ),
  },
  {
    key: "status",
    header: "Estado",
    cell: (row) => (
      <span className="flex flex-col items-start gap-1">
        <StatusBadge value={row.status} map={MEMBERSHIP_STATUS_MAP} />
        {row.can_renew && expiresSoon(row) ? (
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
            Por vencer
          </span>
        ) : null}
        {row.renewed_from_id ? (
          <span className="text-xs text-muted-foreground">Renovación</span>
        ) : null}
      </span>
    ),
  },
];

export function MembershipsTable({
  rows,
  isLoading,
  onEditAction,
  onChangeBranchesAction,
  onRenewAction,
  onCancelAction,
  pagination,
  emptyMessage = "Aún no hay membresías. Crea la primera.",
}: {
  rows: MembershipRow[];
  isLoading: boolean;
  onEditAction: (membership: MembershipRow) => void;
  onChangeBranchesAction: (membership: MembershipRow) => void;
  onRenewAction: (membership: MembershipRow) => void;
  onCancelAction: (membership: MembershipRow) => void;
  pagination?: DataTablePagination;
  emptyMessage?: string;
}) {
  const docs = useRecordDocuments("membership_contract");
  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        isLoading={isLoading}
        emptyMessage={emptyMessage}
        pagination={pagination}
        rowActions={(row) => (
          <RowActions
            label={`Acciones de ${row.member_name || row.member_id}`}
            actions={[
              // Activa o expirada y sin otra membresía posterior (el backend decide).
              row.can_renew && {
                label: "Renovar",
                icon: RefreshCw,
                onSelect: () => onRenewAction(row),
              },
              {
                label: "Editar",
                icon: Pencil,
                onSelect: () => onEditAction(row),
              },
              // Solo los planes `limited` dejan cambiar de sede (el backend valida),
              // y no tiene sentido en una membresía cancelada o expirada.
              ...docs.actionsFor(row.id, { subject: row.member_name }),
              ...(row.branch_access !== "limited" ||
              row.status === "cancelled" ||
              row.status === "expired"
                ? []
                : [
                    {
                      label: "Cambiar sedes",
                      icon: MapPin,
                      onSelect: () => onChangeBranchesAction(row),
                    },
                  ]),
              // Cancelar (con devolución opcional): solo vigentes o pendientes.
              (row.status === "active" || row.status === "pending") && {
                label: "Cancelar",
                icon: Ban,
                variant: "destructive" as const,
                separatorBefore: true,
                onSelect: () => onCancelAction(row),
              },
            ]}
          />
        )}
      />
      {docs.dialog}
    </>
  );
}
