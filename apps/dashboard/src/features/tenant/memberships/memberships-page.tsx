"use client";

import { useState } from "react";
import { usePagination } from "@/features/_shared/use-pagination";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/tabs";
import {
  ResourceHeader,
  SearchInput,
  useDebouncedValue,
} from "@/features/_shared";
import type { MembershipRow } from "./lib/memberships.types";
import { useMemberships } from "./lib/memberships.hooks";
import { MembershipsTable } from "./components/memberships-table";
import { MembershipBranchesDialog } from "./components/membership-branches-dialog";
import { MembershipFormDialog } from "./components/membership-form-dialog";
import { MembershipRenewDialog } from "./components/membership-renew-dialog";
import {
  MembershipFreezeDialog,
  MembershipUnfreezeDialog,
} from "./components/membership-freeze-dialog";
import { MembershipCancelDialog } from "./components/membership-cancel-dialog";
import { ExpiringMembershipsSection } from "./components/expiring-memberships-section";
import {
  PaymentFormDialog,
  type PaymentPreselectedMembership,
} from "@/features/tenant/payments/components/payment-form-dialog";
import { AddInstallmentDialog } from "@/features/tenant/payments/components/add-installment-dialog";
import {
  toMembershipBalance,
  toMembershipCharge,
  type MembershipBalance,
} from "./lib/membership-charge";

/**
 * Filtro de estado. Por defecto solo las vigentes: las canceladas y expiradas
 * no se borran (son el historial del socio y tienen pagos), solo se ocultan.
 */
const ACTIVE_STATUSES = "active,pending,frozen";
const STATUS_OPTIONS: ComboboxOption[] = [
  { value: ACTIVE_STATUSES, label: "Vigentes" },
  { value: "active", label: "Activas" },
  { value: "pending", label: "Pendientes de pago" },
  { value: "frozen", label: "Congeladas" },
  { value: "cancelled", label: "Canceladas" },
  { value: "expired", label: "Expiradas" },
  { value: "", label: "Todas" },
];

/** Pantalla de membresías: lista + búsqueda + filtro + paginación + alta + edición. */
export function MembershipsPage({
  initialTab = "all",
}: {
  initialTab?: "all" | "expiring";
} = {}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(ACTIVE_STATUSES);
  const { page, setPage, perPage, setPerPage } = usePagination();
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const memberships = useMemberships({
    page, perPage,
    search: debouncedSearch,
    status: status || undefined,
  });
  const meta = memberships.data;

  // Diálogo de alta/edición: "new" para crear, una fila para editar, null cerrado.
  const [editing, setEditing] = useState<MembershipRow | "new" | null>(null);
  const [changingBranches, setChangingBranches] =
    useState<MembershipRow | null>(null);
  const [renewing, setRenewing] = useState<MembershipRow | null>(null);
  const [cancelling, setCancelling] = useState<MembershipRow | null>(null);
  const [freezing, setFreezing] = useState<MembershipRow | null>(null);
  const [unfreezing, setUnfreezing] = useState<MembershipRow | null>(null);
  // "Crear y cobrar" / "Renovar y cobrar": la recién creada, lista para cobrar.
  const [charging, setCharging] = useState<PaymentPreselectedMembership | null>(
    null,
  );

  // Ya pagó una parte: se cobra el saldo de ese mismo pago.
  const [chargingBalance, setChargingBalance] =
    useState<MembershipBalance | null>(null);

  function handleCharge(membership: MembershipRow) {
    const balance = toMembershipBalance(membership);
    if (balance) setChargingBalance(balance);
    else setCharging(toMembershipCharge(membership));
  }

  function handleRenewed(renewal: MembershipRow, charge: boolean) {
    if (charge) setCharging(toMembershipCharge(renewal, renewing?.member_name));
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatus(value: string) {
    setStatus(value);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Membresías"
        description="Planes asignados a cada socio: vigencia y estado."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" />
            Nueva membresía
          </Button>
        }
      />

      <Tabs defaultValue={initialTab} className="flex flex-col gap-6">
        <TabsList>
          <TabsTrigger value="all">Membresías</TabsTrigger>
          <TabsTrigger value="expiring">Por vencer</TabsTrigger>
        </TabsList>

        <TabsContent value="expiring">
          <ExpiringMembershipsSection onRenewAction={setRenewing} />
        </TabsContent>

        <TabsContent value="all" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={search}
              onChangeAction={handleSearch}
              placeholder="Buscar por socio o plan…"
            />
            <Combobox
              className="w-52"
              value={status}
              onValueChange={handleStatus}
              options={STATUS_OPTIONS}
              placeholder="Estado"
            />
          </div>

          {memberships.isError ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
              No se pudo cargar la lista de membresías.{" "}
              <button
                type="button"
                className="underline underline-offset-2"
                onClick={() => memberships.refetch()}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <MembershipsTable
              rows={meta?.data ?? []}
              isLoading={memberships.isPending}
              onEditAction={setEditing}
              onChangeBranchesAction={setChangingBranches}
              onRenewAction={setRenewing}
              onFreezeAction={setFreezing}
              onUnfreezeAction={setUnfreezing}
              onCancelAction={setCancelling}
              onChargeAction={handleCharge}
              emptyMessage={
                debouncedSearch || status !== ACTIVE_STATUSES
                  ? "Ninguna membresía coincide con la búsqueda o el filtro."
                  : undefined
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
                isFetching: memberships.isFetching,
              }}
            />
          )}
        </TabsContent>
      </Tabs>

      <MembershipFormDialog
        open={editing !== null}
        membership={editing === "new" ? null : editing}
        onOpenChangeAction={(open) => {
          if (!open) setEditing(null);
        }}
        onCreatedAction={(created, charge) => {
          if (charge) setCharging(toMembershipCharge(created));
        }}
      />
      <MembershipCancelDialog
        membership={cancelling}
        onOpenChangeAction={(open) => {
          if (!open) setCancelling(null);
        }}
      />
      <MembershipFreezeDialog
        membership={freezing}
        onOpenChangeAction={(open) => {
          if (!open) setFreezing(null);
        }}
      />
      <MembershipUnfreezeDialog
        membership={unfreezing}
        onOpenChangeAction={(open) => {
          if (!open) setUnfreezing(null);
        }}
      />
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
      <AddInstallmentDialog
        payment={chargingBalance}
        onOpenChangeAction={(open) => {
          if (!open) setChargingBalance(null);
        }}
      />
      <MembershipBranchesDialog
        membership={changingBranches}
        onOpenChangeAction={(open) => {
          if (!open) setChangingBranches(null);
        }}
      />
    </div>
  );
}
