"use client";

import {
  Ban,
  CircleDollarSign,
  MapPin,
  Pencil,
  Play,
  RefreshCw,
  Snowflake,
} from "lucide-react";
import {
  DataTable,
  RowActions,
  StatusBadge,
  formatDate,
  formatMoney,
  EM_DASH,
  type Column,
  type DataTablePagination,
  type StatusMap,
} from "@/features/_shared";
import { useRecordDocuments } from "@/features/tenant/documents";
import { useHasPermission } from "@/features/tenant/auth";
import { CHARGE_PERMISSION, toMembershipBalance } from "../lib/membership-charge";
import { FREEZE_PERMISSION } from "../lib/memberships.constants";
import { MembershipRow } from "../lib/memberships.types";
import { isOverdue } from "@/features/tenant/payments/lib/payment-balance";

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

/** "Debe S/ 40.00 · 15 ene": saldo del pago en partes y cuándo quedó en pagar. */
function BalanceHint({ row }: { row: MembershipRow }) {
  const balance = toMembershipBalance(row);
  if (!balance || !row.payment?.amount_paid) return null;
  return (
    <span
      className={
        isOverdue(balance.balance_due_date)
          ? "text-xs font-medium text-destructive"
          : "text-xs font-medium text-amber-600 dark:text-amber-400"
      }
    >
      Debe {formatMoney(balance.balance_due)}
      {balance.balance_due_date ? ` · ${formatDate(balance.balance_due_date)}` : ""}
    </span>
  );
}

/** Estado de la membresía -> tono y etiqueta del badge. */
const MEMBERSHIP_STATUS_MAP: StatusMap = {
  active: { label: "Activa", tone: "success" },
  pending: { label: "Pendiente", tone: "info" },
  cancelled: { label: "Cancelada", tone: "danger" },
  expired: { label: "Expirada", tone: "warning" },
  frozen: { label: "Congelada", tone: "neutral" },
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
        {row.freeze?.current ? (
          <span className="text-xs text-muted-foreground">
            Regresa el {formatDate(row.freeze.current.resumes_on)}
          </span>
        ) : null}
        <BalanceHint row={row} />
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
  onFreezeAction,
  onUnfreezeAction,
  onCancelAction,
  onChargeAction,
  pagination,
  emptyMessage = "Aún no hay membresías. Crea la primera.",
}: {
  rows: MembershipRow[];
  isLoading: boolean;
  onEditAction: (membership: MembershipRow) => void;
  onChangeBranchesAction: (membership: MembershipRow) => void;
  onRenewAction: (membership: MembershipRow) => void;
  onFreezeAction: (membership: MembershipRow) => void;
  onUnfreezeAction: (membership: MembershipRow) => void;
  onCancelAction: (membership: MembershipRow) => void;
  /** Cobrar: pago nuevo si está pendiente, o abono si ya pagó una parte. */
  onChargeAction: (membership: MembershipRow) => void;
  pagination?: DataTablePagination;
  emptyMessage?: string;
}) {
  const docs = useRecordDocuments("membership_contract");
  const hasPermission = useHasPermission();
  const canCharge = hasPermission(CHARGE_PERMISSION);
  const canFreeze = hasPermission(FREEZE_PERMISSION);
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
              canCharge &&
                (row.status === "pending" || toMembershipBalance(row) !== null) && {
                  label: toMembershipBalance(row) ? "Cobrar saldo" : "Cobrar",
                  icon: CircleDollarSign,
                  onSelect: () => onChargeAction(row),
                },
              // Activa o expirada y sin otra membresía posterior (el backend decide).
              row.can_renew && {
                label: "Renovar",
                icon: RefreshCw,
                onSelect: () => onRenewAction(row),
              },
              canFreeze &&
                row.can_freeze && {
                  label: "Congelar",
                  icon: Snowflake,
                  onSelect: () => onFreezeAction(row),
                },
              canFreeze &&
                row.status === "frozen" && {
                  label: "Reactivar",
                  icon: Play,
                  onSelect: () => onUnfreezeAction(row),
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
              // Cancelar (con devolución opcional): vigentes, congeladas o pendientes.
              (row.status === "active" ||
                row.status === "frozen" ||
                row.status === "pending") && {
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
