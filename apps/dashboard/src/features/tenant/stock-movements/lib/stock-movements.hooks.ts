import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSelectedBranch } from "@/components/branch";
import { stockMovementsApi } from "./stock-movements.api";
import { stockMovementKeys } from "./stock-movements.keys";
import { StockMovementListParams } from "./stock-movements.types";

/**
 * Historial de movimientos de stock (Kardex), paginado y filtrable. Solo lectura.
 * Se filtra por la sede activa del switcher global; la página no la pasa.
 * Deshabilitada hasta tener sede, para no listar movimientos de todas las sedes.
 */
export function useStockMovements(params: Omit<StockMovementListParams, "branch_id"> = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: StockMovementListParams = {
    ...params,
    branch_id: selectedBranchId ?? undefined,
  };
  return useQuery({
    queryKey: stockMovementKeys.list(listParams),
    queryFn: () => stockMovementsApi.list(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}
