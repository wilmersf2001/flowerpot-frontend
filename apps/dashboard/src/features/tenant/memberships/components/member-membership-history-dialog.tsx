"use client";

import { useState } from "react";
import {
  CalendarCheck,
  CreditCard,
  History,
  Phone,
  RefreshCw,
  Repeat,
  Snowflake,
  UserCheck,
} from "lucide-react";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  AppDialog,
  EM_DASH,
  StatusBadge,
  formatDate,
  formatMoney,
  type StatusMap,
} from "@/features/_shared";
import {
  PaymentFormDialog,
  type PaymentPreselectedMembership,
} from "@/features/tenant/payments/components/payment-form-dialog";
import {
  paymentMethodLabel,
  paymentStatusLabel,
} from "@/features/tenant/payments/lib/payments.constants";
import { useMemberMembershipHistory } from "../lib/memberships.hooks";
import {
  MEMBERSHIP_CANCELLATION_REASON_LABELS,
  MEMBERSHIP_FREEZE_REASON_LABELS,
} from "../lib/memberships.constants";
import type {
  MembershipHistoryItem,
  MembershipRow,
} from "../lib/memberships.types";
import { toMembershipCharge } from "../lib/membership-charge";
import { MembershipRenewDialog } from "./membership-renew-dialog";

const MEMBERSHIP_STATUS_MAP: StatusMap = {
  active: { label: "Activa", tone: "success" },
  pending: { label: "Pendiente", tone: "info" },
  cancelled: { label: "Cancelada", tone: "danger" },
  expired: { label: "Expirada", tone: "warning" },
  frozen: { label: "Congelada", tone: "neutral" },
};

const PAYMENT_STATUS_MAP: StatusMap = {
  completed: { label: paymentStatusLabel("completed"), tone: "success" },
  partially_paid: {
    label: paymentStatusLabel("partially_paid"),
    tone: "warning",
  },
  pending: { label: paymentStatusLabel("pending"), tone: "info" },
  failed: { label: paymentStatusLabel("failed"), tone: "danger" },
  refunded: { label: paymentStatusLabel("refunded"), tone: "neutral" },
};

/** Color del punto de la línea de tiempo según el estado. */
const DOT_CLASS: Record<string, string> = {
  active: "bg-emerald-500 ring-emerald-500/20",
  pending: "bg-sky-500 ring-sky-500/20",
  expired: "bg-amber-500 ring-amber-500/20",
  cancelled: "bg-red-500 ring-red-500/20",
  frozen: "bg-slate-400 ring-slate-400/20",
};

/** Ítem del historial -> fila que espera el diálogo de renovación. */
function toMembershipRow(
  item: MembershipHistoryItem,
  memberName: string,
): MembershipRow {
  return {
    id: item.id,
    member_id: item.member_id,
    member_name: memberName,
    membership_plan_id: item.membership_plan_id,
    plan_name: item.plan_name,
    plan_price_formatted: item.plan_price_formatted,
    plan_price_cents: item.plan_price_cents,
    plan_duration_days: item.plan_duration_days,
    starts_at: item.starts_at,
    ends_at: item.ends_at,
    days_remaining: item.days_remaining,
    has_started: item.has_started,
    is_expired: item.is_expired,
    status: item.status,
    renewed_from_id: item.renewed_from_id,
    can_renew: item.can_renew,
  };
}

/** Socio cuyo historial se muestra. Basta con id y nombre. */
export interface HistoryMember {
  id: number;
  full_name: string;
}

/**
 * Historial de membresías del socio como línea de tiempo vertical (de la
 * más reciente a la más antigua), con sus pagos y asistencias. Desde aquí
 * se puede renovar y cobrar sin salir del módulo de socios.
 */
export function MemberMembershipHistoryDialog({
  member,
  onOpenChangeAction,
}: {
  member: HistoryMember | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const history = useMemberMembershipHistory(member?.id ?? null);
  const data = history.data;
  const [renewing, setRenewing] = useState<MembershipRow | null>(null);
  const [charging, setCharging] = useState<PaymentPreselectedMembership | null>(
    null,
  );

  const memberName = data?.member.full_name ?? member?.full_name ?? "";
  const timeline = data?.timeline ?? [];
  const current = timeline.find(
    (item) => item.id === data?.summary.current_membership_id,
  );
  // Renovable: la vigente o, si no hay, la última que se pueda renovar.
  const renewable = timeline.find((item) => item.can_renew);

  function handleRenewed(renewal: MembershipRow, charge: boolean) {
    if (charge) setCharging(toMembershipCharge(renewal, memberName));
  }

  return (
    <>
      <AppDialog
        open={member !== null}
        onOpenChange={onOpenChangeAction}
        className="sm:max-w-2xl"
        title={
          <span className="flex items-center gap-2">
            <History className="size-5 text-muted-foreground" />
            Historial de membresías
          </span>
        }
        description={
          data ? (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium text-foreground">{memberName}</span>
              {data.member.dni ? <span>DNI {data.member.dni}</span> : null}
              {data.member.phone ? (
                <a
                  href={`tel:${data.member.phone}`}
                  className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
                >
                  <Phone className="size-3.5" />
                  {data.member.phone}
                </a>
              ) : null}
            </span>
          ) : (
            memberName
          )
        }
        footer={
          <Button variant="outline" onClick={() => onOpenChangeAction(false)}>
            Cerrar
          </Button>
        }
      >
        {history.isPending ? (
          <HistorySkeleton />
        ) : history.isError ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            No se pudo cargar el historial.{" "}
            <button
              type="button"
              className="underline underline-offset-2"
              onClick={() => history.refetch()}
            >
              Reintentar
            </button>
          </div>
        ) : timeline.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
            <History className="size-8" />
            Este socio todavía no tiene membresías.
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Resumen */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <SummaryTile
                label="Socio desde"
                value={formatDate(data!.summary.member_since)}
              />
              <SummaryTile
                label="Membresías"
                value={String(data!.summary.total_memberships)}
                hint={
                  data!.summary.renewals
                    ? `${data!.summary.renewals} renovación${data!.summary.renewals === 1 ? "" : "es"}`
                    : undefined
                }
              />
              <SummaryTile
                label="Total pagado"
                value={data!.summary.total_paid_formatted ?? EM_DASH}
              />
              <SummaryTile
                label="Asistencias"
                value={String(data!.summary.total_attendances)}
              />
            </div>

            {/* Estado actual + acción principal */}
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4",
                current
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "bg-muted/40",
              )}
            >
              <div className="flex flex-col gap-0.5 text-sm">
                {current ? (
                  <>
                    <span className="font-medium">
                      {current.plan_name} · vigente hasta{" "}
                      {formatDate(current.ends_at)}
                    </span>
                    <span className="text-muted-foreground">
                      {current.status === "frozen"
                        ? "Congelada: al regresar le quedarán "
                        : current.days_remaining === 1
                          ? "Queda "
                          : "Quedan "}
                      {current.days_remaining === 1
                        ? "1 día"
                        : `${current.days_remaining} días`}
                      {current.can_renew || current.status === "frozen"
                        ? ""
                        : " · ya tiene la siguiente en cola"}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-medium">Sin membresía vigente</span>
                    <span className="text-muted-foreground">
                      Última: {timeline[0]!.plan_name}, hasta{" "}
                      {formatDate(timeline[0]!.ends_at)}.
                    </span>
                  </>
                )}
              </div>
              {renewable ? (
                <Button
                  size="sm"
                  onClick={() =>
                    setRenewing(toMembershipRow(renewable, memberName))
                  }
                >
                  <RefreshCw className="size-4" />
                  Renovar
                </Button>
              ) : null}
            </div>

            {/* Línea de tiempo vertical */}
            <ol className="relative ml-2 border-l border-border">
              {timeline.map((item) => (
                <TimelineItem
                  key={item.id}
                  item={item}
                  isCurrent={item.id === current?.id}
                  renewedFrom={timeline.find(
                    (t) => t.id === item.renewed_from_id,
                  )}
                />
              ))}
            </ol>
          </div>
        )}
      </AppDialog>

      <MembershipRenewDialog
        membership={renewing}
        onOpenChangeAction={(open) => {
          if (!open) setRenewing(null);
        }}
        onRenewedAction={handleRenewed}
      />
      <PaymentFormDialog
        open={charging !== null}
        membership={charging}
        onOpenChangeAction={(open) => {
          if (!open) setCharging(null);
        }}
      />
    </>
  );
}

function SummaryTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-base font-semibold tabular-nums">{value}</div>
      {hint ? (
        <div className="text-xs text-muted-foreground">{hint}</div>
      ) : null}
    </div>
  );
}

function TimelineItem({
  item,
  isCurrent,
  renewedFrom,
}: {
  item: MembershipHistoryItem;
  isCurrent: boolean;
  renewedFrom?: MembershipHistoryItem;
}) {
  const queued = item.status !== "cancelled" && item.has_started === false;

  return (
    <li className="mb-6 ml-6 last:mb-0">
      <span
        className={cn(
          "absolute -left-1.75 mt-1.5 size-3.5 rounded-full ring-4",
          DOT_CLASS[item.status] ?? "bg-muted-foreground ring-muted",
        )}
        aria-hidden
      />

      <div
        className={cn(
          "flex flex-col gap-2 rounded-xl border p-3",
          isCurrent && "border-emerald-500/40 shadow-sm",
        )}
      >
        {/* Cabecera: plan, estado y etiquetas */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{item.plan_name}</span>
          <StatusBadge value={item.status} map={MEMBERSHIP_STATUS_MAP} />
          {isCurrent ? (
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Actual
            </span>
          ) : null}
          {queued ? (
            <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-400">
              En cola
            </span>
          ) : null}
          <span className="ml-auto text-sm text-muted-foreground">
            {item.plan_price_formatted}
          </span>
        </div>

        {/* Vigencia y datos */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <CalendarCheck className="size-3.5" />
            {formatDate(item.starts_at)} – {formatDate(item.ends_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <UserCheck className="size-3.5" />
            {item.attendances_count} asistencia
            {item.attendances_count === 1 ? "" : "s"}
          </span>
          {item.renewed_from_id ? (
            <span className="inline-flex items-center gap-1">
              <Repeat className="size-3.5" />
              Renovación
              {renewedFrom
                ? ` de la que vencía el ${formatDate(renewedFrom.ends_at)}`
                : ""}
            </span>
          ) : null}
        </div>

        {/* Congelamientos */}
        {item.freezes.map((freeze) => (
          <div
            key={freeze.id}
            className="flex items-start gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5 text-sm"
          >
            <Snowflake className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="tabular-nums">
                {freeze.ended_on ? "Congelada" : "Congelada ahora"}{" "}
                {freeze.days} día{freeze.days === 1 ? "" : "s"}: del{" "}
                {formatDate(freeze.starts_on)}, regreso el{" "}
                {formatDate(freeze.ended_on ?? freeze.resumes_on)} ·{" "}
                {MEMBERSHIP_FREEZE_REASON_LABELS[freeze.reason] ??
                  freeze.reason}
              </span>
              <span className="text-xs text-muted-foreground">
                {freeze.frozen_by_name
                  ? `Congeló ${freeze.frozen_by_name}`
                  : ""}
                {freeze.ended_by_name
                  ? ` · Terminó ${freeze.ended_by_name}`
                  : ""}
                {freeze.notes ? ` · “${freeze.notes}”` : ""}
              </span>
            </div>
          </div>
        ))}

        {/* Pagos */}
        {item.payments.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {item.payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5 text-sm"
              >
                <CreditCard className="size-3.5 text-muted-foreground" />
                <span className="tabular-nums">
                  {formatMoney(payment.amount_paid)}
                  {payment.amount_paid < payment.amount
                    ? ` de ${formatMoney(payment.amount)}`
                    : ""}
                </span>
                <StatusBadge value={payment.status} map={PAYMENT_STATUS_MAP} />
                {payment.methods.length ? (
                  <span className="text-muted-foreground">
                    {payment.methods.map(paymentMethodLabel).join(", ")}
                  </span>
                ) : null}
                {payment.paid_at ? (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {formatDate(payment.paid_at)}
                  </span>
                ) : null}
                {payment.refunds.map((refund, i) => (
                  <span
                    key={i}
                    className="basis-full text-xs text-red-600 dark:text-red-400"
                  >
                    Devuelto {formatMoney(refund.amount)} por{" "}
                    {paymentMethodLabel(refund.method)}
                    {refund.reference ? ` (op. ${refund.reference})` : ""}
                    {refund.refunded_at
                      ? ` el ${formatDate(refund.refunded_at)}`
                      : ""}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        ) : item.status === "pending" ? (
          <p className="text-sm text-sky-700 dark:text-sky-400">
            Sin pago registrado.
          </p>
        ) : null}

        {item.status === "cancelled" && item.cancellation_reason ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            Motivo:{" "}
            {MEMBERSHIP_CANCELLATION_REASON_LABELS[item.cancellation_reason] ??
              item.cancellation_reason}
          </p>
        ) : null}
        {item.notes ? (
          <p className="text-sm text-muted-foreground italic">“{item.notes}”</p>
        ) : null}
        {item.created_by_name ? (
          <p className="text-xs text-muted-foreground">
            Registrada por {item.created_by_name}
            {item.created_at ? ` el ${formatDate(item.created_at)}` : ""}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function HistorySkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
