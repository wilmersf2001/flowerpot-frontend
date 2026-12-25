"use client";

import { useState } from "react";
import { usePagination } from "@/features/_shared/use-pagination";
import { AlertTriangle, Plus, Wallet } from "lucide-react";
import { useCurrentCashRegister } from "@/features/tenant/cash-register";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/tabs";
import { ExportExcelButton, ResourceHeader, SearchInput, formatDate, useDebouncedValue } from "@/features/_shared";
import type { PaymentRow } from "./lib/payments.types";
import { usePaymentBalancesSummary, usePayments } from "./lib/payments.hooks";
import { PaymentsTable } from "./components/payments-table";
import { PendingBalancesSection } from "./components/pending-balances-section";
import { PaymentFormDialog } from "./components/payment-form-dialog";
import { PaymentNotesDialog } from "./components/payment-notes-dialog";
import { AddInstallmentDialog } from "./components/add-installment-dialog";
import { RefundPaymentDialog } from "./components/refund-payment-dialog";
import { DeletePaymentDialog } from "./components/delete-payment-dialog";

/** Pantalla de pagos: lista + búsqueda + paginación + alta manual + abonos + reembolso + borrado. */
export function PaymentsPage() {
  const [search, setSearch] = useState("");
  const { page, setPage, perPage, setPerPage } = usePagination();
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const currentRegister = useCurrentCashRegister();
  const balances = usePaymentBalancesSummary();
  // Lo que hay que cobrar ya: vencido o prometido para hoy.
  const dueNow = (balances.data?.overdue.count ?? 0) + (balances.data?.today.count ?? 0);
  const payments = usePayments({ page, perPage, search: debouncedSearch });
  const meta = payments.data;

  const [creating, setCreating] = useState(false);
  const [editingNotes, setEditingNotes] = useState<PaymentRow | null>(null);
  const [addingInstallment, setAddingInstallment] = useState<PaymentRow | null>(null);
  const [refunding, setRefunding] = useState<PaymentRow | null>(null);
  const [deleting, setDeleting] = useState<PaymentRow | null>(null);

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Pagos"
        description="Cobros de membresías y otros conceptos."
        action={
          <div className="flex flex-wrap gap-2">
            <ExportExcelButton
              path="/payments/export"
              permission="payments.export"
              title="Exportar pagos"
              description="Tres hojas: los pagos registrados en el periodo, cada abono con la sede donde se cobró y las devoluciones."
              filters={{ search: debouncedSearch }}
              withDates
              fallbackName="pagos.xlsx"
            />
            <Button onClick={() => setCreating(true)}>
              <Plus className="size-4" />
              Registrar pago
            </Button>
          </div>
        }
      />

      {!currentRegister.isPending && !currentRegister.isError ? (
        currentRegister.data == null ? (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="size-4 shrink-0" />
            No hay una caja abierta en esta sede: ábrela para cobrar en efectivo. Yape, Plin,
            transferencia y POS sí se pueden registrar.
          </div>
        ) : currentRegister.data.is_stale ? (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="size-4 shrink-0" />
            La caja del {formatDate(currentRegister.data.opened_at)} sigue abierta: ciérrala y abre
            la de hoy para cobrar en efectivo.
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
            <Wallet className="size-4 shrink-0" />
            Hay una caja abierta: los pagos en efectivo se sumarán a caja.
          </div>
        )
      ) : null}

      <Tabs defaultValue="all" className="flex flex-col gap-6">
        <TabsList>
          <TabsTrigger value="all">Pagos</TabsTrigger>
          <TabsTrigger value="balances">
            Por cobrar
            {dueNow > 0 ? (
              <Badge tone="danger" variant="soft">
                {dueNow}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="balances">
          <PendingBalancesSection onChargeAction={setAddingInstallment} />
        </TabsContent>

        <TabsContent value="all" className="flex flex-col gap-6">
          <SearchInput
            value={search}
            onChangeAction={handleSearch}
            placeholder="Buscar por socio…"
          />

          {payments.isError ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
              No se pudo cargar la lista de pagos.{" "}
              <button
                type="button"
                className="underline underline-offset-2"
                onClick={() => payments.refetch()}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <PaymentsTable
              rows={meta?.data ?? []}
              isLoading={payments.isPending}
              onEditNotesAction={setEditingNotes}
              onAddInstallmentAction={setAddingInstallment}
              onRefundAction={setRefunding}
              onDeleteAction={setDeleting}
              emptyMessage={debouncedSearch ? "Ningún pago coincide con la búsqueda." : undefined}
              pagination={{
                page: meta?.current_page ?? page,
                lastPage: meta?.last_page ?? 1,
                total: meta?.total ?? 0,
                from: meta?.from ?? null,
                to: meta?.to ?? null,
                onPageChangeAction: setPage,
                pageSize: perPage,
                onPageSizeChangeAction: setPerPage,
                isFetching: payments.isFetching,
              }}
            />
          )}
        </TabsContent>
      </Tabs>

      <PaymentFormDialog open={creating} onOpenChangeAction={setCreating} />
      <PaymentNotesDialog
        payment={editingNotes}
        onOpenChangeAction={(open) => {
          if (!open) setEditingNotes(null);
        }}
      />
      <AddInstallmentDialog
        payment={addingInstallment}
        onOpenChangeAction={(open) => {
          if (!open) setAddingInstallment(null);
        }}
      />
      <RefundPaymentDialog
        payment={refunding}
        onOpenChangeAction={(open) => {
          if (!open) setRefunding(null);
        }}
      />
      <DeletePaymentDialog
        payment={deleting}
        onOpenChangeAction={(open) => {
          if (!open) setDeleting(null);
        }}
      />
    </div>
  );
}
