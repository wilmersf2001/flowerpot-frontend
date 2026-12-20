import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelectedBranch } from "@/components/branch";
import { cashRegisterApi } from "./cash-register.api";
import { cashRegisterKeys } from "./cash-register.keys";
import {
  CashMovementListParams,
  CashRegisterListParams,
  CloseCashRegisterInput,
  CreateCashMovementInput,
  DigitalRange,
  OpenCashRegisterInput,
  VoidCashMovementInput,
} from "./cash-register.types";

/** Caja abierta de la sede activa del switcher global (o `null` si no hay ninguna). */
export function useCurrentCashRegister() {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: cashRegisterKeys.current(selectedBranchId),
    queryFn: () => cashRegisterApi.current(selectedBranchId),
    enabled: selectedBranchId != null,
  });
}

/** Resumen (ingresos/egresos/balance esperado) de la caja abierta de la sede activa. */
export function useCurrentCashRegisterSummary(enabled = true) {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: cashRegisterKeys.currentSummary(selectedBranchId),
    queryFn: () => cashRegisterApi.currentSummary(selectedBranchId),
    enabled: enabled && selectedBranchId != null,
  });
}

/** Movimientos paginados de la caja abierta de la sede activa. */
export function useCurrentCashMovements(params: CashMovementListParams = {}, enabled = true) {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: cashRegisterKeys.currentMovements(selectedBranchId, params),
    queryFn: () => cashRegisterApi.currentMovements(params, selectedBranchId),
    placeholderData: keepPreviousData,
    enabled: enabled && selectedBranchId != null,
  });
}

/** Movimientos digitales de la sede activa en un rango de fechas (sin caja de por medio). */
export function useDigitalMovements(params: CashMovementListParams & DigitalRange) {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: cashRegisterKeys.digitalMovements(selectedBranchId, params),
    queryFn: () => cashRegisterApi.digitalMovements(params, selectedBranchId!),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

/** Entradas y salidas por canal digital de la sede activa. */
export function useDigitalSummary(range: DigitalRange) {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: cashRegisterKeys.digitalSummary(selectedBranchId, range),
    queryFn: () => cashRegisterApi.digitalSummary(range, selectedBranchId!),
    enabled: selectedBranchId != null,
  });
}

/** Abre una caja para la sede activa del switcher global. */
/**
 * Al abrir o cerrar una caja cambia "la caja actual" de la sede, pero el
 * resumen y los movimientos se guardan en caché por sede: sin borrarlos se
 * verían por un momento los de la caja anterior. Se eliminan y se recarga todo.
 */
function resetCurrentRegisterCache(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.removeQueries({ queryKey: [...cashRegisterKeys.all, "current-summary"] });
  queryClient.removeQueries({ queryKey: [...cashRegisterKeys.all, "current-movements"] });
  return queryClient.invalidateQueries({ queryKey: cashRegisterKeys.all });
}

export function useOpenCashRegister() {
  const queryClient = useQueryClient();
  const { selectedBranchId } = useSelectedBranch();
  return useMutation({
    mutationFn: (input: OpenCashRegisterInput) =>
      cashRegisterApi.open({
        ...input,
        branch_id: selectedBranchId ? Number(selectedBranchId) : null,
      }),
    onSuccess: () => resetCurrentRegisterCache(queryClient),
  });
}

export function useCloseCashRegister() {
  const queryClient = useQueryClient();
  const { selectedBranchId } = useSelectedBranch();
  return useMutation({
    // La API necesita la sede de la caja (los usuarios no tienen una sede fija)
    mutationFn: (input: CloseCashRegisterInput) =>
      cashRegisterApi.close({
        ...input,
        branch_id: selectedBranchId ? Number(selectedBranchId) : null,
      }),
    onSuccess: () => resetCurrentRegisterCache(queryClient),
  });
}

/** Registra un movimiento manual: en efectivo en la caja abierta, digital en la sede. */
export function useCreateCashMovement() {
  const queryClient = useQueryClient();
  const { selectedBranchId } = useSelectedBranch();
  return useMutation({
    mutationFn: (input: CreateCashMovementInput) =>
      cashRegisterApi.createMovement({
        ...input,
        branch_id: selectedBranchId ? Number(selectedBranchId) : null,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cashRegisterKeys.all }),
  });
}

export function useVoidCashMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VoidCashMovementInput }) =>
      cashRegisterApi.voidMovement(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: cashRegisterKeys.all }),
  });
}

/** Historial de cajas (abiertas y cerradas), acotado a la sede activa. */
export function useCashRegisterHistory(params: CashRegisterListParams = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: CashRegisterListParams = { ...params, branch_id: selectedBranchId };
  return useQuery({
    queryKey: cashRegisterKeys.historyList(listParams),
    queryFn: () => cashRegisterApi.history(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

/** Resumen de una caja histórica (cerrada o no) por id. */
export function useCashRegisterHistorySummary(id: string | null) {
  return useQuery({
    queryKey: cashRegisterKeys.historySummary(id ?? ""),
    queryFn: () => cashRegisterApi.historySummary(id as string),
    enabled: id != null,
  });
}

/** Movimientos paginados de una caja histórica por id. */
export function useCashRegisterHistoryMovements(
  id: string | null,
  params: CashMovementListParams = {},
) {
  return useQuery({
    queryKey: cashRegisterKeys.historyMovements(id ?? "", params),
    queryFn: () => cashRegisterApi.historyMovements(id as string, params),
    placeholderData: keepPreviousData,
    enabled: id != null,
  });
}

/** Catálogo de enums (métodos de pago, categorías…) para construir selects. */
/** Último cierre de la sede activa: se sugiere como monto de apertura. */
export function useLastCashClosing(enabled = true) {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: [...cashRegisterKeys.all, "last-closing", selectedBranchId],
    queryFn: () => cashRegisterApi.lastClosing(selectedBranchId!),
    enabled: enabled && selectedBranchId != null,
  });
}

export function useCashRegisterCatalog() {
  return useQuery({
    queryKey: cashRegisterKeys.catalog(),
    queryFn: () => cashRegisterApi.catalog(),
    staleTime: Infinity,
  });
}
