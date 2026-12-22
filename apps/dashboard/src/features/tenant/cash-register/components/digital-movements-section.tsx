"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox } from "@repo/ui/combobox";
import { DatePicker } from "@repo/ui/date-picker";
import { DEFAULT_PAGE_SIZE, ResourceHeader, toLocalDate } from "@/features/_shared";
import { localDateOffset } from "@/features/_shared/format";
import { useHasPermission } from "@/features/tenant/auth";
import { useDigitalMovements, useDigitalSummary } from "../lib/cash-register.hooks";
import type { CashMovementRow, CashPaymentMethod } from "../lib/cash-register.types";
import { DIGITAL_METHOD_OPTIONS } from "./cash-channel-tabs";
import { CashChannelsCard } from "./cash-channels-card";
import { CashMovementFormDialog } from "./cash-movement-form-dialog";
import { CashMovementsTable } from "./cash-movements-table";
import { VoidCashMovementDialog } from "./void-cash-movement-dialog";

/**
 * Pestaña "Digital": lo que entró y salió de la sede por Yape, Plin,
 * transferencia, POS y Culqi en las fechas elegidas (por defecto hoy). No
 * depende de que haya una caja abierta.
 */
export function DigitalMovementsSection() {
  const hasPermission = useHasPermission();
  const canViewHistory = hasPermission("cash_register.view_history");
  const today = localDateOffset(0);

  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<number>(DEFAULT_PAGE_SIZE);
  const [creating, setCreating] = useState(false);
  const [voiding, setVoiding] = useState<CashMovementRow | null>(null);

  const range = { date_from: from || to || today, date_to: to || from || today };
  const summary = useDigitalSummary(range);
  const movements = useDigitalMovements({
    ...range,
    page,
    perPage,
    payment_method: (method || undefined) as CashPaymentMethod | undefined,
  });
  const meta = movements.data;

  function withPageReset(setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      setPage(1);
    };
  }

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Digital"
        description="Yape, Plin, transferencias y tarjetas de la sede activa. Se registran solos, haya o no caja abierta."
        action={
          hasPermission("cash_register.add_movement") ? (
            <Button variant="outline" onClick={() => setCreating(true)}>
              <Plus className="size-4" />
              Nuevo movimiento
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        {canViewHistory ? (
          <>
            <DatePicker
              className="w-44"
              value={from}
              onValueChange={withPageReset(setFrom)}
              placeholder="Desde"
              toDate={toLocalDate(to || today)}
            />
            <DatePicker
              className="w-44"
              value={to}
              onValueChange={withPageReset(setTo)}
              placeholder="Hasta"
              fromDate={from ? toLocalDate(from) : undefined}
              toDate={toLocalDate(today)}
            />
          </>
        ) : null}
        <Combobox
          className="w-52"
          value={method}
          onValueChange={withPageReset(setMethod)}
          options={DIGITAL_METHOD_OPTIONS}
          placeholder="Canal"
        />
      </div>

      {summary.isError || movements.isError ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          No se pudo cargar lo digital de la sede.{" "}
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => {
              summary.refetch();
              movements.refetch();
            }}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <CashChannelsCard
            rows={summary.data?.by_method}
            isLoading={summary.isPending}
            emptyMessage="Sin movimientos digitales en estas fechas."
            showTotal
          />

          <CashMovementsTable
            rows={meta?.data ?? []}
            isLoading={movements.isPending}
            onVoidAction={hasPermission("cash_register.add_movement") ? setVoiding : undefined}
            emptyMessage="Sin movimientos digitales en estas fechas."
            pagination={{
              page: meta?.current_page ?? page,
              lastPage: meta?.last_page ?? 1,
              total: meta?.total ?? 0,
              from: meta?.from ?? null,
              to: meta?.to ?? null,
              onPageChangeAction: setPage,
              pageSize: perPage,
              onPageSizeChangeAction: (size) => {
                setPerPage(size);
                setPage(1);
              },
              isFetching: movements.isFetching,
            }}
          />
        </>
      )}

      <CashMovementFormDialog channel="digital" open={creating} onOpenChangeAction={setCreating} />
      <VoidCashMovementDialog
        movement={voiding}
        onOpenChangeAction={(open) => {
          if (!open) setVoiding(null);
        }}
      />
    </div>
  );
}
