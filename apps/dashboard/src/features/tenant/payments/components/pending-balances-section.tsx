"use client";

import { useState } from "react";
import { CalendarClock, CircleDollarSign, MessageCircle } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import {
  DataTable,
  RowActions,
  SearchInput,
  formatDate,
  useDebouncedValue,
  type Column,
} from "@/features/_shared";
import { usePagination } from "@/features/_shared/use-pagination";
import { useHasPermission } from "@/features/tenant/auth";
import { CHARGE_PERMISSION } from "@/features/tenant/memberships/lib/membership-charge";
import { balanceWhatsappHref } from "../lib/payment-balance";
import { formatSoles } from "../lib/payments.constants";
import { usePaymentBalancesSummary, usePayments } from "../lib/payments.hooks";
import type { BalanceRange, PaymentRow } from "../lib/payments.types";
import { PaymentDueDateDialog } from "./payment-due-date-dialog";

const RANGES: { value: BalanceRange; label: string; tone?: string }[] = [
  { value: "overdue", label: "Vencidos", tone: "text-destructive" },
  { value: "today", label: "Pagan hoy", tone: "text-amber-600 dark:text-amber-400" },
  { value: "upcoming", label: "Próximos" },
  { value: "undated", label: "Sin fecha" },
];

const columns: Column<PaymentRow>[] = [
  {
    key: "member",
    header: "Socio",
    cell: (row) => (
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{row.member_name || row.member_id}</span>
        {row.member_phone ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {row.member_phone}
          </span>
        ) : null}
      </div>
    ),
  },
  {
    key: "membership",
    header: "Plan",
    cell: (row) => (
      <span className="text-muted-foreground">
        {row.membership_plan_name || row.membership_id}
      </span>
    ),
  },
  {
    key: "balance_due",
    header: "Debe",
    cell: (row) => (
      <div className="flex flex-col tabular-nums">
        <span className="font-medium">{formatSoles(row.balance_due)}</span>
        <span className="text-xs text-muted-foreground">
          pagó {formatSoles(row.amount_paid)} de {formatSoles(row.amount)}
        </span>
      </div>
    ),
  },
  {
    key: "balance_due_date",
    header: "Quedó en pagar",
    cell: (row) => (
      <span
        className={cn(
          "tabular-nums",
          row.is_overdue ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {row.balance_due_date ? formatDate(row.balance_due_date) : "Sin fecha"}
      </span>
    ),
  },
];

/** "Por cobrar": quién debe, cuánto y cuándo quedó en pagar. */
export function PendingBalancesSection({
  onChargeAction,
}: {
  onChargeAction: (payment: PaymentRow) => void;
}) {
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<BalanceRange | null>(null);
  const [rescheduling, setRescheduling] = useState<PaymentRow | null>(null);
  const { page, setPage, perPage, setPerPage } = usePagination();
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const canCharge = useHasPermission()(CHARGE_PERMISSION);
  const summary = usePaymentBalancesSummary();
  const balances = usePayments({
    page,
    perPage,
    search: debouncedSearch,
    with_balance: 1,
    due: range ?? undefined,
    sort_by: "balance_due_date",
    sort_order: "asc",
  });
  const meta = balances.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {RANGES.map(({ value, label, tone }) => {
          const item = summary.data?.[value];
          const selected = range === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setRange(selected ? null : value);
                setPage(1);
              }}
              className={cn(
                "flex flex-col gap-1 rounded-xl border bg-card p-4 text-left transition-colors",
                selected
                  ? "border-primary ring-1 ring-primary"
                  : "hover:bg-muted/50",
              )}
            >
              <span className="text-xs text-muted-foreground">{label}</span>
              <span
                className={cn(
                  "text-2xl font-semibold tabular-nums",
                  item?.count ? tone : "text-muted-foreground",
                )}
              >
                {item?.count ?? "…"}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {item ? formatSoles(item.total) : ""}
              </span>
            </button>
          );
        })}
      </div>

      <SearchInput
        value={search}
        onChangeAction={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder="Buscar por socio…"
      />

      {balances.isError ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          No se pudo cargar lo que está por cobrar.{" "}
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => balances.refetch()}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={meta?.data ?? []}
          isLoading={balances.isPending}
          emptyMessage={
            debouncedSearch || range
              ? "Nadie debe con ese filtro."
              : "Nadie tiene saldos por pagar."
          }
          pagination={{
            page: meta?.current_page ?? page,
            lastPage: meta?.last_page ?? 1,
            total: meta?.total ?? 0,
            from: meta?.from ?? null,
            to: meta?.to ?? null,
            onPageChangeAction: setPage,
            pageSize: perPage,
            onPageSizeChangeAction: setPerPage,
            isFetching: balances.isFetching,
          }}
          rowActions={(row) => {
            const whatsapp = balanceWhatsappHref(row);
            return (
              <RowActions
                label={`Acciones del saldo de ${row.member_name || row.member_id}`}
                actions={[
                  canCharge && {
                    label: "Cobrar saldo",
                    icon: CircleDollarSign,
                    onSelect: () => onChargeAction(row),
                  },
                  whatsapp !== null && {
                    label: "Recordar por WhatsApp",
                    icon: MessageCircle,
                    onSelect: () =>
                      window.open(whatsapp, "_blank", "noopener,noreferrer"),
                  },
                  canCharge && {
                    label: "Cambiar fecha",
                    icon: CalendarClock,
                    onSelect: () => setRescheduling(row),
                  },
                ]}
              />
            );
          }}
        />
      )}

      <PaymentDueDateDialog
        payment={rescheduling}
        onOpenChangeAction={(open) => {
          if (!open) setRescheduling(null);
        }}
      />
    </div>
  );
}
