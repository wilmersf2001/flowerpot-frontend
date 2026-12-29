// TODO(gen): `api.d.ts` todavía no tiene `PurchaseOrderResource`. Se escribe a
// mano y se reemplaza al correr `npm run gen -w packages/types`.

import type { BaseListParams, ListFilters } from "@/features/_shared/list-params";
import type { PURCHASE_ORDER_STATUSES } from "./purchase-orders.constants";

export type PurchaseOrderStatus = (typeof PURCHASE_ORDER_STATUSES)[number];

/** Proveedor o sede referenciados desde una orden de compra. */
export interface PurchaseOrderPartyRef {
  id: number;
  name: string;
}

export interface PurchaseOrderItemProductRef {
  id: number;
  name: string;
  sku: string;
}

export interface PurchaseOrderItemRow {
  id: number;
  product_id: number;
  /** `null` si el producto fue eliminado. */
  product: PurchaseOrderItemProductRef | null;
  quantity: number;
  unit_cost: number;
  subtotal: number;
}

export interface PurchaseOrderRow {
  id: number;
  /** Fecha pura `YYYY-MM-DD`. */
  order_date: string;
  status: PurchaseOrderStatus;
  /** Moneda de la orden (`PEN`, `USD`, …). */
  currency: string;
  /** Soles por 1 unidad de la moneda de la orden; `null` si es en soles. */
  exchange_rate: number | null;
  /** Total (con IGV) en la moneda de la orden. */
  total: number;
  /** Total convertido a soles con el tipo de cambio de la orden. */
  total_pen: number;
  supplier_id: number;
  supplier: PurchaseOrderPartyRef | null;
  branch_id: number;
  branch: PurchaseOrderPartyRef | null;
  /** Usuario que lo registró. */
  recorded_by: PurchaseOrderPartyRef | null;
  items: PurchaseOrderItemRow[];
  /** Fecha-hora ISO 8601, o `null` mientras esté `pending`. */
  received_at: string | null;
  /** Comprobante del proveedor; `null` hasta que se recibe la orden. */
  document_type: PurchaseOrderDocumentType | null;
  document_number: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PurchaseOrderListParams extends BaseListParams {
  supplier_id?: string;
  branch_id?: string;
  status?: PurchaseOrderStatus;
  /** `order_date >=` (inclusive). */
  date_from?: string;
  /** `order_date <=` (inclusive). */
  date_to?: string;
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type PurchaseOrderFilters = ListFilters<PurchaseOrderListParams>;

export interface PurchaseOrderItemInput {
  product_id: number;
  quantity: number;
  unit_cost: number;
}

/** Cuerpo de `POST /purchase-orders`. */
export interface CreatePurchaseOrderInput {
  supplier_id: number;
  branch_id: number;
  order_date: string;
  currency: string;
  /** Obligatorio si `currency` no es soles. */
  exchange_rate?: number;
  items: PurchaseOrderItemInput[];
}

/**
 * Cuerpo de `PATCH /purchase-orders/{id}`. Solo válido si la orden está
 * `pending`. Si se envía `items`, reemplaza la lista completa (no es merge).
 */
export interface UpdatePurchaseOrderInput {
  supplier_id?: number;
  branch_id?: number;
  order_date?: string;
  items?: PurchaseOrderItemInput[];
}

export type PurchaseOrderDocumentType = "factura" | "boleta" | "guia" | "otro";

/** Cuerpo de `PATCH /purchase-orders/{id}/receive`: el comprobante es obligatorio. */
export interface ReceivePurchaseOrderInput {
  received_at?: string;
  document_type: PurchaseOrderDocumentType;
  /** Número del comprobante del proveedor, ej. `FV54-0002833`. */
  document_number: string;
}
