/** Ruta del recurso en la API (el `apiClient` le antepone `/api/proxy`). */
export const STOCK_MOVEMENTS_ENDPOINT = "/stock-movements";

/** Tamaño de página por defecto del listado de movimientos de stock. */
export const STOCK_MOVEMENTS_PER_PAGE = 15;

/**
 * Origen del movimiento. Este módulo es solo lectura: venta/anulación salen de
 * Ventas, compra de Órdenes de compra y ajuste de "Ajustar stock" en Productos.
 */
export const STOCK_MOVEMENT_TYPES = ["compra", "venta", "anulacion_venta", "ajuste"] as const;
