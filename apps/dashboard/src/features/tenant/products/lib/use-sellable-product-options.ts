"use client";

import { useCallback, useRef } from "react";
import type { ComboboxOption } from "@repo/ui/combobox";
import { formatMoney } from "@/features/_shared/format";
import { useAsyncOptions } from "@/features/_shared/use-async-options";
import { productsApi } from "./products.api";
import { stockInBranch } from "./products.hooks";
import { productKeys } from "./products.keys";
import type { ProductFilters, ProductRow } from "./products.types";

// Archivo aparte con "use client": `useRef` no se puede importar desde un
// Server Component, y el índice de productos lo importan páginas de servidor.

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
