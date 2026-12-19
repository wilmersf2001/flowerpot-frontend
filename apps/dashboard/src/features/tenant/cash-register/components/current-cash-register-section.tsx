"use client";

import { useState } from "react";
import { AlertTriangle, Lock, Plus, Unlock } from "lucide-react";
import { ApiError } from "@repo/api-client";
import { Button } from "@repo/ui/button";
import { toast } from "@repo/ui/toast";
import { DEFAULT_PAGE_SIZE, ResourceHeader } from "@/features/_shared";
import {
  useCurrentCashMovements,
  useCurrentCashRegister,
  useCurrentCashRegisterSummary,
  useSyncPendingCash,
} from "../lib/cash-register.hooks";
import { formatSoles } from "../lib/cash-register.constants";
import { CashRegisterSummaryCard } from "./cash-register-summary-card";
import { CashChannelsCard } from "./cash-channels-card";
import { CashChannelTabs, channelParams, type CashChannel } from "./cash-channel-tabs";
import { CashMovementsTable } from "./cash-movements-table";
import { OpenCashRegisterDialog } from "./open-cash-register-dialog";
import { CloseCashRegisterDialog } from "./close-cash-register-dialog";
import { CashMovementFormDialog } from "./cash-movement-form-dialog";
import { VoidCashMovementDialog } from "./void-cash-movement-dialog";
import type { CashMovementRow, CashRegisterRow } from "../lib/cash-register.types";

/** Pestaña "Caja actual": sin caja abierta ofrece abrirla; con caja, resumen + movimientos. */
export function CurrentCashRegisterSection() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<number>(DEFAULT_PAGE_SIZE);
  // Por defecto el cajero ve el efectivo: es lo que cuenta al cerrar.
  const [channel, setChannel] = useState<CashChannel>("cash");
  const [method, setMethod] = useState("");
  const register = useCurrentCashRegister();
  const summary = useCurrentCashRegisterSummary(register.data != null);
  const movements = useCurrentCashMovements(
    { page, perPage, ...channelParams(channel, method) },
    register.data != null,
  );
  const syncPending = useSyncPendingCash();

  const [opening, setOpening] = useState(false);
  const [closing, setClosing] = useState<CashRegisterRow | null>(null);
  const [creatingMovement, setCreatingMovement] = useState(false);
  const [voiding, setVoiding] = useState<CashMovementRow | null>(null);

  if (register.isPending) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Cargando caja…</p>;
  }

  if (register.data == null) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed p-10 text-center">
        <p className="text-sm text-muted-foreground">
          No hay una caja abierta para esta sede. Ábrela para empezar a registrar movimientos.
        </p>
        <Button onClick={() => setOpening(true)}>
          <Unlock className="size-4" />
          Abrir caja
        </Button>
        <OpenCashRegisterDialog open={opening} onOpenChangeAction={setOpening} />
      </div>
    );
  }

  const meta = movements.data;
  const pending = summary.data?.pending_cash_records;
  const pendingCount = (pending?.installments_count ?? 0) + (pending?.refunds_count ?? 0);

  function handleSyncPending() {
    syncPending.mutate(undefined, {
      onSuccess: (synced) =>
        toast.success(
          `${synced.installments + synced.refunds} movimiento(s) registrados en esta caja.`,
        ),
      onError: (err) =>
        toast.error(err instanceof ApiError ? err.message : "No se pudo registrar lo pendiente."),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Caja actual"
        description="Movimientos de la caja abierta de la sede activa."
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCreatingMovement(true)}>
              <Plus className="size-4" />
              Nuevo movimiento
            </Button>
            <Button variant="destructive" onClick={() => setClosing(register.data)}>
              <Lock className="size-4" />
              Cerrar caja
            </Button>
          </div>
        }
      />

      {pendingCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 text-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div className="flex flex-col gap-0.5">
              <span className="font-medium">
                {pendingCount} movimiento(s) de esta sede no entraron a caja
              </span>
              <span className="text-muted-foreground">
                {pending!.installments_count
                  ? `${pending!.installments_count} cobro(s) por ${formatSoles(pending!.installments_total)}`
                  : ""}
                {pending!.installments_count && pending!.refunds_count ? " · " : ""}
                {pending!.refunds_count
                  ? `${pending!.refunds_count} devolución(es) por ${formatSoles(pending!.refunds_total)}`
                  : ""}
                . Pasa cuando no había caja abierta (p. ej. pagos con Culqi).
              </span>
            </div>
          </div>
          <Button size="sm" onClick={handleSyncPending} disabled={syncPending.isPending}>
            {syncPending.isPending ? "Registrando…" : "Registrar en esta caja"}
          </Button>
        </div>
      ) : null}

      <CashRegisterSummaryCard
        register={register.data}
        summary={summary.data}
        isLoading={summary.isPending}
      />

      <CashChannelsCard summary={summary.data} isLoading={summary.isPending} />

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
        rows={meta?.data ?? []}
        isLoading={movements.isPending}
        onVoidAction={setVoiding}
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

      <CloseCashRegisterDialog
        register={closing}
        onOpenChangeAction={(open) => {
          if (!open) setClosing(null);
        }}
      />
      <CashMovementFormDialog open={creatingMovement} onOpenChangeAction={setCreatingMovement} />
      <VoidCashMovementDialog
        movement={voiding}
        onOpenChangeAction={(open) => {
          if (!open) setVoiding(null);
        }}
      />
    </div>
  );
}
