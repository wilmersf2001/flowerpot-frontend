import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelectedBranch } from "@/components/branch";
import { productKeys } from "@/features/tenant/products";
import { stockMovementKeys } from "@/features/tenant/stock-movements";
import { purchaseOrdersApi } from "./purchase-orders.api";
import { purchaseOrderKeys } from "./purchase-orders.keys";
import {
  CreatePurchaseOrderInput,
  PurchaseOrderListParams,
  ReceivePurchaseOrderInput,
  UpdatePurchaseOrderInput,
} from "./purchase-orders.types";

/**
 * Lista paginada de órdenes de compra, con filtros opcionales.
 * Se filtra por la sede activa del switcher global; la página no la pasa.
 * Deshabilitada hasta tener sede, para no listar registros de otras sedes.
 */
export function usePurchaseOrders(params: Omit<PurchaseOrderListParams, "branch_id"> = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: PurchaseOrderListParams = { ...params, branch_id: selectedBranchId ?? undefined };
  return useQuery({
    queryKey: purchaseOrderKeys.list(listParams),
    queryFn: () => purchaseOrdersApi.list(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePurchaseOrderInput) => purchaseOrdersApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
  });
}

/** Solo válido si la orden está `pending`. */
export function useUpdatePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdatePurchaseOrderInput }) =>
      purchaseOrdersApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
  });
}

/** Soft delete. Solo válido si la orden está `pending`. */
export function useDeletePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchaseOrdersApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
  });
}

export function useRestorePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchaseOrdersApi.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all }),
  });
}

/**
 * Recibe la orden: sube el stock de la sede, actualiza el costo de cada
 * producto y crea los movimientos "compra". Irreversible desde la API, así
 * que también refresca productos (stock/costo) y el Kardex de movimientos.
 */
export function useReceivePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ReceivePurchaseOrderInput }) =>
      purchaseOrdersApi.receive(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: stockMovementKeys.all });
    },
  });
}
