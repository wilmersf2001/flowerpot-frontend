import type {
  BaseListParams,
  ListFilters,
} from "@/features/_shared/list-params";
import type {
  CASH_EXPENSE_CATEGORIES,
  CASH_INCOME_CATEGORIES,
  CASH_PAYMENT_METHODS,
  CASH_REGISTER_STATUSES,
} from "./cash-register.constants";

export type CashPaymentMethod = (typeof CASH_PAYMENT_METHODS)[number];
export type CashIncomeCategory = (typeof CASH_INCOME_CATEGORIES)[number];
export type CashExpenseCategory = (typeof CASH_EXPENSE_CATEGORIES)[number];
export type CashRegisterStatus = (typeof CASH_REGISTER_STATUSES)[number];
export type CashMovementType = "income" | "expense";

/** Fila de `GET /cash-register/current` y del historial (`CashRegisterResource`). */
export interface CashRegisterRow {
  id: string;
  branch_id: string;
  opened_by: string | null;
  closed_by: string | null;
  status: CashRegisterStatus;
  opening_balance: number;
  closing_amount: number | null;
  current_balance: number;
  difference: number | null;
  opened_at: string;
  closed_at: string | null;
  opening_notes: string | null;
  closing_notes: string | null;
  /** Abierta desde un día anterior: hay que cerrarla para cobrar efectivo. */
  is_stale: boolean;
  /** Lo que quedó en el cierre anterior y por qué se abrió con otro monto. */
  expected_opening: number | null;
  opening_difference_reason: string | null;
  /** Solo cerrada: efectivo entregado, a quién y cuánto quedó en caja. */
  handed_over_amount: number;
  handed_over_to: string | null;
  remaining_balance: number | null;
  /** Se cerró un día después de abrirla. */
  closed_late: boolean;

  /** Solo si el backend cargó la relación (`whenLoaded`). */
  branch_name?: string;
  opened_by_name?: string;
  closed_by_name?: string;
}

export interface CashRegisterListParams extends BaseListParams {
  status?: CashRegisterStatus;
  branch_id?: string | null;
  date_from?: string;
  date_to?: string;
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type CashRegisterFilters = ListFilters<CashRegisterListParams>;

/** Cuerpo de `POST /cash-register/open` (`OpenCashRegisterRequest`). */
export interface OpenCashRegisterInput {
  branch_id?: number | null;
  opening_balance: number;
  /** Obligatorio si no coincide con lo que quedó en el último cierre. */
  opening_difference_reason?: string;
  opening_notes?: string | null;
}

/** Cuerpo de `POST /cash-register/close` (`CloseCashRegisterRequest`). */
export interface CloseCashRegisterInput {
  /** Sede de la caja a cerrar (`useCloseCashRegister` la inyecta). */
  branch_id?: number | null;
  closing_balance: number;
  handed_over_amount?: number;
  handed_over_to?: string;
  closing_notes?: string | null;
}

/** `GET /cash-register/last-closing`: se sugiere al abrir la caja. */
export interface LastClosing {
  closing_balance: number;
  handed_over_amount: number;
  /** Contado menos entregado: con esto se abre. */
  remaining_balance: number;
  closed_at: string | null;
}

/** `GET /cash-register/current/summary` y `GET /cash-registers/{id}/summary`. */
export interface CashRegisterSummary {
  register: {
    id: string;
    status: CashRegisterStatus;
    branch_id: string;
    branch_name?: string;
    opening_balance: number;
    opening_notes: string | null;
    opened_at: string;
    closed_at: string | null;
    opened_by: { id: string; name: string } | null;
    closed_by: { id: string; name: string } | null;
  };
  totals: {
    total_income: number;
    total_expenses: number;
    net_movement: number;
    cash_income: number;
    cash_expenses: number;
    expected_cash_balance: number;
    closing_balance: number | null;
    expected_cash: number | null;
    cash_difference: number | null;
    difference_type: string | null;
  };
  /** Gastos en efectivo de la sede aún sin aprobar (aviso al cerrar). */
  pending_cash_expenses: { count: number; total: number };
  movements_count: {
    total: number;
    income: number;
    expenses: number;
    automatic: number;
    voided: number;
  };
  income_by_method: Record<string, number>;
  income_by_category: Record<string, number>;
  expense_by_category: Record<string, number>;
  channel_split: {
    physical_cash: number;
    digital: number;
  };
  /** Entradas, salidas y neto por canal (efectivo = caja; el resto, digital). */
  by_method: CashChannelSummary[];
  /** Total devuelto en el turno (egresos `membership_refund`). */
  refunds_total: number;
}

/** Una fila del resumen por canal. */
export interface CashChannelSummary {
  method: string;
  /** Efectivo físico (cuenta para caja). */
  is_physical: boolean;
  income: number;
  expense: number;
  net: number;
  count: number;
}

/** Sede y fechas de `GET /cash-movements/digital(/summary)`. */
export interface DigitalRange {
  date_from: string;
  date_to: string;
}

/** `GET /cash-movements/digital/summary`: lo digital de la sede por canal. */
export interface DigitalSummary {
  income: number;
  expense: number;
  net: number;
  by_method: CashChannelSummary[];
}

/** Fila de `GET /cash-register/current/movements` (`CashMovementResource`). */
export interface CashMovementRow {
  id: string;
  /** `null`: digital sin caja abierta ese día (pertenece solo a la sede). */
  cash_register_id: string | null;
  expense_id: string | null;
  installment_id: string | null;
  type: CashMovementType;
  category: string | null;
  payment_method: CashPaymentMethod;
  amount: number;
  description: string;
  reference: string | null;
  is_automatic: boolean;
  is_voided: boolean;
  /** Caja cerrada o digital de otro día: ya no se puede anular. */
  is_locked: boolean;
  /** Por qué no se anula desde Caja (viene de un pago, venta, gasto…); null = se puede. */
  void_block: string | null;
  void_reason: string | null;
  movement_at: string;
  created_at: string;

  /** Solo si el backend cargó la relación (`whenLoaded`). */
  recorded_by_name?: string;
  expense_description?: string;
  expense_category_name?: string;
}

export interface CashMovementListParams extends BaseListParams {
  type?: CashMovementType;
  category?: string;
  payment_method?: CashPaymentMethod;
  /** `cash` = solo efectivo (caja); `digital` = el resto. */
  channel?: "cash" | "digital";
  is_voided?: boolean;
  is_automatic?: boolean;
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type CashMovementFilters = ListFilters<CashMovementListParams>;

/** Cuerpo de `POST /cash-movements` (`StoreCashMovementRequest`). */
export interface CreateCashMovementInput {
  /** Sede del movimiento (`useCreateCashMovement` la inyecta). */
  branch_id?: number | null;
  type: CashMovementType;
  category: string;
  payment_method: CashPaymentMethod;
  amount: number;
  description: string;
  reference?: string | null;
  movement_at?: string | null;
}

/** Cuerpo de `DELETE /cash-movements/{id}` (`VoidCashMovementRequest`). */
export interface VoidCashMovementInput {
  void_reason: string;
}

/** `GET /cash-register/catalog`. */
export interface CashRegisterCatalog {
  payment_methods: string[];
  income_categories: string[];
  expense_categories: string[];
  physical_cash_methods: string[];
  statuses: string[];
}
