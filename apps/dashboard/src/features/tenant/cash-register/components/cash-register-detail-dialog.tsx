"use client";

import { useState } from "react";
import { AppDialog, DEFAULT_PAGE_SIZE, formatDate } from "@/features/_shared";
import {
  useCashRegisterHistoryMovements,
  useCashRegisterHistorySummary,
} from "../lib/cash-register.hooks";
import { formatSoles } from "../lib/cash-register.constants";
import { CashChannelsCard } from "./cash-channels-card";
import { CashChannelTabs, channelParams, type CashChannel } from "./cash-channel-tabs";
import { CashMovementsTable } from "./cash-movements-table";
import { VoidCashMovementDialog } from "./void-cash-movement-dialog";
import type {
  CashMovementRow,
  CashRegisterRow,
} from "../lib/cash-register.types";

/**
 * Detalle de una caja histórica: resumen + movimientos. Se puede anular un
 * movimiento aunque la caja esté cerrada — el backend exige
 * `cash_register.view_history` para eso y responde 403 si falta.
 */
export function CashRegisterDetailDialog({
  register,
  onOpenChangeAction,
}: {
  register: CashRegisterRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const open = register !== null;
  const summary = useCashRegisterHistorySummary(register?.id ?? null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<number>(DEFAULT_PAGE_SIZE);
  const [channel, setChannel] = useState<CashChannel>("cash");
  const [method, setMethod] = useState("");
  const movements = useCashRegisterHistoryMovements(register?.id ?? null, {
    page,
    perPage,
    ...channelParams(channel, method),
  });
  const meta = movements.data;
  const [voiding, setVoiding] = useState<CashMovementRow | null>(null);

  return (
    <>
      <AppDialog
        open={open}
        onOpenChange={(next) => {
          // La próxima caja que se abra arranca en la primera página, en efectivo.
          if (!next) {
            setPage(1);
            setChannel("cash");
            setMethod("");
          }
          onOpenChangeAction(next);
        }}
        className="max-w-3xl"
        title={register ? `Caja del ${formatDate(register.opened_at)}` : ""}
        description={
          register?.closed_at
            ? `Cerrada el ${formatDate(register.closed_at)}${register.closed_late ? " (cierre tardío)" : ""}.`
            : "Caja aún abierta."
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Apertura", value: register?.opening_balance ?? 0 },
              {
                label: "Ingresos",
                value: summary.data?.totals.total_income ?? 0,
              },
              {
                label: "Egresos",
                value: summary.data?.totals.total_expenses ?? 0,
              },
              {
                label: "Cierre",
                value:
                  register?.closing_amount ?? register?.current_balance ?? 0,
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border p-3">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {summary.isLoading ? "…" : formatSoles(item.value)}
                </p>
              </div>
            ))}
          </div>

          {register && register.status === "closed" ? (
            <p className="rounded-xl border p-3 text-sm text-muted-foreground">
              {register.handed_over_amount > 0
                ? `Se entregaron ${formatSoles(register.handed_over_amount)} a ${register.handed_over_to}. `
                : "No se entregó dinero. "}
              Quedaron{" "}
              <span className="font-medium text-foreground">
                {formatSoles(register.remaining_balance ?? 0)}
              </span>{" "}
              en caja.
            </p>
          ) : null}
          {register?.opening_difference_reason ? (
            <p className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
              Se abrió con {formatSoles(register.opening_balance)}
              {register.expected_opening != null
                ? ` en vez de ${formatSoles(register.expected_opening)}`
                : ""}
              : {register.opening_difference_reason}
            </p>
          ) : null}

          <CashChannelsCard
            rows={summary.data?.by_method}
            refundsTotal={summary.data?.refunds_total}
            isLoading={summary.isLoading}
          />

          <CashChannelTabs
            channel={channel}
            method={method}
            summary={summary.data}
            onChannelChangeAction={(next) => {
              setChannel(next);
              setMethod("");
              setPage(1);
            }}
            onMethodChangeAction={(next) => {
              setMethod(next);
              setPage(1);
            }}
          />

          <CashMovementsTable
            rows={movements.data?.data ?? []}
            isLoading={movements.isPending}
            // Una caja cerrada no se modifica (la API lo rechaza): sin "Anular".
            onVoidAction={register?.status === "open" ? setVoiding : undefined}
            emptyMessage="Sin movimientos en esta caja."
            pagination={{
              page: meta?.current_page ?? page,
              lastPage: meta?.last_page ?? 1,
              total: meta?.total ?? 0,
              from: meta?.from ?? null,
              to: meta?.to ?? null,
              onPageChangeAction: setPage,
              isFetching: movements.isFetching,
              pageSize: perPage,
              onPageSizeChangeAction: (size) => {
                setPerPage(size);
                setPage(1);
              },
            }}
          />
        </div>
      </AppDialog>

      <VoidCashMovementDialog
        movement={voiding}
        onOpenChangeAction={(next) => {
          if (!next) setVoiding(null);
        }}
      />
    </>
  );
}
