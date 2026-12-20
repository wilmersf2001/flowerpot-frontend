"use client";

import { useState } from "react";
import { usePagination } from "@/features/_shared/use-pagination";
import { Download, MessageCircle, PhoneCall, RefreshCw } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { toast } from "@repo/ui/toast";
import {
  DataTable,
  EM_DASH,
  RowActions,
  SearchInput,
  StatusBadge,
  formatDate,
  saveBlob,
  useDebouncedValue,
  type Column,
  type StatusMap,
} from "@/features/_shared";
import { formatMoney, fromCents } from "@/features/_shared/format";
import { useHasPermission } from "@/features/tenant/auth";
import {
  EXPIRING_WINDOWS,
  FOLLOW_UP_CHANNEL_LABELS,
  FOLLOW_UP_OUTCOME_LABELS,
  RENEWAL_RISK_LABELS,
} from "../lib/memberships.constants";
import { membershipsApi } from "../lib/memberships.api";
import {
  useExpiringMemberships,
  useExpiringSummary,
} from "../lib/memberships.hooks";
import type {
  ExpiringListParams,
  ExpiringMembershipRow,
  ExpiringStage,
  MembershipRow,
} from "../lib/memberships.types";
import { MembershipFollowUpDialog } from "./membership-follow-up-dialog";
import { expiryLabel, whatsappHref } from "./expiring-contact";

const WINDOW_OPTIONS: ComboboxOption[] = EXPIRING_WINDOWS.map((days) => ({
  value: String(days),
  label: `Próximos ${days} días`,
}));

const EXPIRED_OPTIONS: ComboboxOption[] = [
  { value: "7", label: "+ vencidas (7 días)" },
  { value: "15", label: "+ vencidas (15 días)" },
  { value: "30", label: "+ vencidas (30 días)" },
  { value: "0", label: "Sin vencidas" },
];

const STAGE_OPTIONS: ComboboxOption[] = [
  { value: "", label: "Todo el seguimiento" },
  { value: "not_contacted", label: "Sin contactar" },
  { value: "due", label: "Toca volver a contactar" },
  { value: "contacted", label: "Ya contactados" },
  { value: "will_renew", label: "Dijeron que renuevan" },
  { value: "lost", label: "No renovarán" },
];

const RISK_MAP: StatusMap = {
  high: { label: RENEWAL_RISK_LABELS.high, tone: "danger" },
  medium: { label: RENEWAL_RISK_LABELS.medium, tone: "warning" },
  low: { label: RENEWAL_RISK_LABELS.low, tone: "success" },
};

/** Tono del aviso de vencimiento: rojo hoy o vencida, ámbar en 3 días. */
function expiryTone(daysLeft: number): string {
  if (daysLeft <= 0) return "text-red-600 dark:text-red-400";
  if (daysLeft <= 3) return "text-amber-600 dark:text-amber-400";
  return "text-muted-foreground";
}

function isDue(row: ExpiringMembershipRow): boolean {
  const next = row.last_follow_up?.next_contact_at;
  if (!next) return false;
  return next <= new Date().toLocaleDateString("en-CA");
}

/** El diálogo de renovar trabaja con `MembershipRow`: se adapta la fila. */
function toMembershipRow(row: ExpiringMembershipRow): MembershipRow {
  return {
    id: row.id,
    member_id: row.member_id,
    member_name: row.member_name ?? undefined,
    membership_plan_id: row.membership_plan_id,
    plan_name: row.plan_name,
    plan_price_cents: row.plan_price_cents ?? undefined,
    plan_price_formatted:
      row.plan_price_cents != null
        ? formatMoney(fromCents(row.plan_price_cents))
        : "",
    plan_duration_days: row.plan_duration_days ?? undefined,
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    days_remaining: Math.max(0, row.days_left),
    is_expired: row.days_left < 0,
    status: row.status,
    can_renew: row.can_renew,
  };
}

/**
 * Pestaña "Por vencer": a quién llamar hoy. Tarjetas por tramo, filtros, la
 * lista con asistencia y último contacto, y exportación a Excel.
 */
export function ExpiringMembershipsSection({
  onRenewAction,
}: {
  onRenewAction: (membership: MembershipRow) => void;
}) {
  const hasPermission = useHasPermission();
  const canRenew = hasPermission("memberships.renew");
  const canFollowUp = hasPermission("memberships.edit");

  const [search, setSearch] = useState("");
  const [days, setDays] = useState("7");
  const [expiredDays, setExpiredDays] = useState("7");
  const [stage, setStage] = useState("");
  const { page, setPage, perPage, setPerPage } = usePagination();
  const [exporting, setExporting] = useState(false);
  const [following, setFollowing] = useState<ExpiringMembershipRow | null>(
    null,
  );
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const range = { days: Number(days), expired_days: Number(expiredDays) };
  const params: ExpiringListParams = {
    ...range,
    page, perPage,
    search: debouncedSearch,
    stage: (stage || undefined) as ExpiringStage | undefined,
  };
  const list = useExpiringMemberships(params);
  const summary = useExpiringSummary(range);
  const meta = list.data;
  const s = summary.data;

  function resetPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  async function handleExport() {
    setExporting(true);
    try {
      saveBlob(
        await membershipsApi.exportExpiring(params),
        `membresias-por-vencer-${new Date().toLocaleDateString("en-CA")}.xlsx`,
      );
    } catch {
      toast.error("No se pudo generar el Excel.");
    } finally {
      setExporting(false);
    }
  }

  const cards: {
    label: string;
    value: number | undefined;
    tone?: string;
    stage?: ExpiringStage;
  }[] = [
    {
      label: "Vencen hoy",
      value: s?.today,
      tone: "text-red-600 dark:text-red-400",
    },
    {
      label: "En 1 a 3 días",
      value: s?.within_3_days,
      tone: "text-amber-600 dark:text-amber-400",
    },
    { label: "En 4 a 7 días", value: s?.within_7_days },
    ...(Number(days) > 7
      ? [{ label: `En 8 a ${days} días`, value: s?.later }]
      : []),
    ...(Number(expiredDays) > 0
      ? [
          {
            label: "Vencidas sin renovar",
            value: s?.expired,
            tone: "text-red-600 dark:text-red-400",
          },
        ]
      : []),
    { label: "Sin contactar", value: s?.not_contacted, stage: "not_contacted" },
    { label: "Toca volver a contactar", value: s?.due, stage: "due" },
  ];

  const columns: Column<ExpiringMembershipRow>[] = [
    {
      key: "member_name",
      header: "Socio",
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.member_name ?? EM_DASH}</span>
          <span className="text-xs text-muted-foreground">
            {[row.member_phone, row.branch_name].filter(Boolean).join(" · ") ||
              "Sin teléfono"}
          </span>
        </div>
      ),
    },
    {
      key: "ends_at",
      header: "Vencimiento",
      cell: (row) => (
        <div className="flex flex-col">
          <span className={`font-medium ${expiryTone(row.days_left)}`}>
            {expiryLabel(row.days_left)}
          </span>
          <span className="text-xs text-muted-foreground">
            {row.plan_name} · {formatDate(row.ends_at)}
          </span>
        </div>
      ),
    },
    {
      key: "recent_attendances",
      header: "Asistencia (30 días)",
      cell: (row) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge value={row.risk} map={RISK_MAP} />
          <span className="text-xs text-muted-foreground">
            {row.recent_attendances} visita(s)
            {row.last_attendance_at
              ? ` · última ${formatDate(row.last_attendance_at)}`
              : " · sin visitas"}
          </span>
        </div>
      ),
    },
    {
      key: "last_follow_up",
      header: "Último contacto",
      cell: (row) =>
        row.last_follow_up ? (
          <div className="flex flex-col">
            <span>
              {FOLLOW_UP_OUTCOME_LABELS[row.last_follow_up.outcome] ??
                row.last_follow_up.outcome}
            </span>
            <span className="text-xs text-muted-foreground">
              {FOLLOW_UP_CHANNEL_LABELS[row.last_follow_up.channel] ??
                row.last_follow_up.channel}{" "}
              · {formatDate(row.last_follow_up.contacted_at)}
            </span>
            {isDue(row) ? (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Toca volver a contactar
              </span>
            ) : null}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">Sin contactar</span>
        ),
    },
    {
      key: "balance_due",
      header: "Debe",
      cell: (row) =>
        row.balance_due > 0 ? (
          <span className="tabular-nums text-red-600 dark:text-red-400">
            {formatMoney(row.balance_due)}
          </span>
        ) : (
          EM_DASH
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => {
          const active = card.stage != null && stage === card.stage;
          const content = (
            <>
              <p className="text-xs text-muted-foreground">{card.label}</p>
              <p
                className={`mt-1 text-xl font-semibold tabular-nums ${card.tone ?? ""}`}
              >
                {summary.isPending ? "…" : (card.value ?? 0)}
              </p>
            </>
          );
          return card.stage ? (
            <button
              key={card.label}
              type="button"
              onClick={() => resetPage(setStage)(active ? "" : card.stage!)}
              className={`rounded-xl border p-3 text-left transition-colors hover:bg-muted/50 ${active ? "border-primary bg-primary/5" : ""}`}
            >
              {content}
            </button>
          ) : (
            <div key={card.label} className="rounded-xl border p-3">
              {content}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChangeAction={resetPage(setSearch)}
          placeholder="Buscar por nombre, DNI o teléfono…"
        />
        <Combobox
          className="w-44"
          value={days}
          onValueChange={resetPage(setDays)}
          options={WINDOW_OPTIONS}
        />
        <Combobox
          className="w-48"
          value={expiredDays}
          onValueChange={resetPage(setExpiredDays)}
          options={EXPIRED_OPTIONS}
        />
        <Combobox
          className="w-56"
          value={stage}
          onValueChange={resetPage(setStage)}
          options={STAGE_OPTIONS}
        />
        <Button
          variant="outline"
          className="ml-auto"
          onClick={handleExport}
          disabled={exporting}
        >
          <Download className="size-4" />
          {exporting ? "Generando…" : "Exportar Excel"}
        </Button>
      </div>

      {list.isError ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          No se pudo cargar la lista.{" "}
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => list.refetch()}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={meta?.data ?? []}
          isLoading={list.isPending}
          emptyMessage={
            debouncedSearch || stage
              ? "Nadie coincide con la búsqueda o el filtro."
              : "Nadie vence en este periodo. 🎉"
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
            isFetching: list.isFetching,
          }}
          rowActions={(row) => {
            const wa = whatsappHref(row);
            return (
              <RowActions
                label={`Acciones de ${row.member_name ?? "el socio"}`}
                actions={[
                  canFollowUp && {
                    label: "Registrar contacto",
                    icon: PhoneCall,
                    onSelect: () => setFollowing(row),
                  },
                  wa != null && {
                    label: "Escribir por WhatsApp",
                    icon: MessageCircle,
                    onSelect: () =>
                      globalThis.open(wa, "_blank", "noopener,noreferrer"),
                  },
                  canRenew &&
                    row.can_renew && {
                      label: "Renovar",
                      icon: RefreshCw,
                      onSelect: () => onRenewAction(toMembershipRow(row)),
                    },
                ]}
              />
            );
          }}
        />
      )}

      <MembershipFollowUpDialog
        membership={following}
        onOpenChangeAction={(open) => {
          if (!open) setFollowing(null);
        }}
      />
    </div>
  );
}
