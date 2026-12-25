import { useCallback, useRef } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Paginated } from "@repo/types";
import type { ComboboxOption } from "@repo/ui/combobox";
import { formatMoney } from "@/features/_shared/format";
import { useAsyncOptions } from "@/features/_shared/use-async-options";
import { productsApi } from "./products.api";
import { productKeys } from "./products.keys";
import {
  AdjustStockInput,
  CreateProductInput,
  ProductFilters,
  ProductListParams,
  ProductRow,
  UpdateProductInput,
} from "./products.types";

/** Lista paginada de productos, con búsqueda y filtros (categoría, estado) opcionales. */
export function useProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProductInput) => productsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateProductInput }) =>
      productsApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

/**
 * Ajuste manual de stock. Refresca productos y el historial de movimientos
 * (su key es `["stock-movements"]`; no se importa `stockMovementKeys` para no
 * crear un ciclo: ese módulo ya importa de productos).
 */
export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AdjustStockInput }) =>
      productsApi.adjustStock(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
    },
  });
}

export function useRestoreProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsApi.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

/**
 * Activa/desactiva un producto al vuelo (el `Switch` de la tabla), con
 * actualización optimista: la fila cambia de estado en el acto y se revierte
 * si el backend falla. No hay endpoint dedicado; se usa el `update` general
 * enviando solo `is_active`.
 */
export function useToggleProductActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (product: ProductRow) =>
      productsApi.update(product.id, { is_active: !product.is_active }),
    onMutate: async (product: ProductRow) => {
      await queryClient.cancelQueries({ queryKey: productKeys.lists() });
      const snapshots = queryClient.getQueriesData<Paginated<ProductRow>>({
        queryKey: productKeys.lists(),
      });
      for (const [key, page] of snapshots) {
        if (!page) continue;
        queryClient.setQueryData<Paginated<ProductRow>>(key, {
          ...page,
          data: page.data.map((row) =>
            row.id === product.id ? { ...row, is_active: !row.is_active } : row,
          ),
        });
      }
      return { snapshots };
    },
    onError: (_err, _product, context) => {
      for (const [key, page] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, page);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  });
}

const toProductOption = (product: ProductRow): ComboboxOption => ({
  value: String(product.id),
  label: product.name,
  hint: product.sku,
});

/**
 * Opciones asíncronas de producto (buscador por nombre o SKU) para combobox.
 * Los formularios pasan `{ is_active: true }`; los filtros de listas, nada.
 */
export function useProductOptions(enabled = true, filters: ProductFilters = {}) {
  return useAsyncOptions<ProductRow>({
    queryKey: (search) => productKeys.options(search, filters),
    fetchPage: ({ search, page }) => productsApi.list({ search, page, perPage: 20, ...filters }),
    toOption: toProductOption,
    enabled,
  });
}

/** Stock de un producto en una sede (0 si no tiene registro ahí). */
export function stockInBranch(product: ProductRow, branchId: string | null): number {
  if (!branchId) return 0;
  return product.stocks.find((stock) => String(stock.branch_id) === branchId)?.quantity ?? 0;
}

const SELLABLE_FILTERS: ProductFilters = { is_active: true };

/**
 * Opciones para VENDER en una sede: solo productos activos, y cada opción
 * muestra precio y stock de esa sede. `getProduct(id)` devuelve la fila de un
 * producto ya listado, para calcular subtotales y total en el formulario.
 */
export function useSellableProductOptions(enabled: boolean, branchId: string | null) {
  const rows = useRef(new Map<string, ProductRow>());

  const toOption = useCallback(
    (product: ProductRow): ComboboxOption => {
      rows.current.set(String(product.id), product);
      const stock = stockInBranch(product, branchId);
      return {
        value: String(product.id),
        label: product.name,
        hint: `${formatMoney(product.sale_price)} · ${stock > 0 ? `stock ${stock}` : "sin stock"}`,
      };
    },
    [branchId],
  );

  const source = useAsyncOptions<ProductRow>({
    queryKey: (search) => productKeys.options(search, SELLABLE_FILTERS),
    fetchPage: ({ search, page }) =>
      productsApi.list({ search, page, perPage: 20, ...SELLABLE_FILTERS }),
    toOption,
    enabled,
  });

  const getProduct = useCallback((id: string) => rows.current.get(id), []);

  return { source, getProduct };
}
