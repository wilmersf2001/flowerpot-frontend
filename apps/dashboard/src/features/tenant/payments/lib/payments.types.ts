import type {
  BaseListParams,
  ListFilters,
} from "@/features/_shared/list-params";
import type { PAYMENT_METHODS, PAYMENT_STATUSES } from "./payments.constants";

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Fila de `GET /payments` — `PaymentResource`. */
export interface PaymentRow {
  id: number;
  membership_id: number;
  member_id: number;
  member_name?: string;
  member_phone?: string | null;
  membership_plan_name?: string;

  // Montos (soles, no céntimos).
  amount: number;
  amount_paid: number;
  gateway_fee: number;
  balance_due: number;
  /** Cuándo quedó en pagar el saldo (`YYYY-MM-DD`). */
  balance_due_date?: string | null;
  is_overdue?: boolean;
  net_amount: number;

  gateway: string;
  status: PaymentStatus;

  // Solo si el gateway es Culqi.
  gateway_transaction_id?: string;
  gateway_status?: string;

  notes: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;

  /** Relaciones: solo vienen si el backend las cargó (`whenLoaded`). */
  member?: { full_name: string; dni: string };
  membership?: { plan_name: string };
  /** Fechas acordadas para el saldo, la más reciente primero (solo detalle). */
  due_dates?: PaymentDueDate[];
}

export interface PaymentDueDate {
  due_date: string;
  note: string | null;
  recorded_by: string | null;
  created_at: string;
}

/** Tramo de lo por cobrar según la fecha prometida. */
export type BalanceRange = "overdue" | "today" | "upcoming" | "undated";

/** `GET /payments/balances/summary`. */
export type PaymentBalancesSummary = Record<
  BalanceRange,
  { count: number; total: number }
>;

/** Cuerpo de `PATCH /payments/{id}/due-date`. */
export interface ReschedulePaymentInput {
  balance_due_date: string;
  note?: string | null;
}

/**
 * Cuerpo de `POST /payments/{id}/refund` (`RefundPaymentRequest`). La
 * devolución se registra en caja como egreso por `refund_method`, que puede
 * ser distinto al canal del cobro. Culqi no lo necesita (vuelve a la tarjeta).
 */
export interface RefundPaymentInput {
  refund_method?: PaymentMethod | null;
  reference_code?: string | null;
  notes?: string | null;
  /** Motivo de la baja: el reembolso cancela la membresía. */
  cancellation_reason?: string | null;
}

export interface PaymentListParams extends BaseListParams {
  branch_id?: string | null;
  member_id?: number;
  /** Solo pagos en partes con saldo por cobrar. */
  with_balance?: 1;
  due?: BalanceRange;
  sort_by?: "balance_due_date";
  sort_order?: "asc" | "desc";
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type PaymentFilters = ListFilters<PaymentListParams>;

/**
 * Cuerpo de `POST /payments` (`StorePaymentRequest`). `payment_method`
 * describe el primer abono; los siguientes se crean con
 * `POST /payments/{id}/installments`. `gateway` no se envía: el backend lo
 * deduce solo a partir de `payment_method`.
 */
export interface CreatePaymentInput {
  membership_id: number;
  branch_id?: number | null;
  amount: number;
  amount_paid: number;
  payment_method: PaymentMethod;
  reference_code?: string | null;
  notes?: string | null;
  paid_at?: string | null;
  /** Obligatorio si `amount_paid` no cubre el precio. */
  balance_due_date?: string;
}

/**
 * Cuerpo de `PATCH /payments/{id}` (`UpdatePaymentRequest`). Solo permite
 * corregir las notas generales del cobro; los abonos no se editan desde aquí.
 */
export interface UpdatePaymentInput {
  notes?: string | null;
}

/** Cuerpo de `POST /payments/{id}/installments` (`StoreInstallmentRequest`). */
export interface CreateInstallmentInput {
  amount: number;
  /** Sede que recibe el dinero. */
  branch_id?: number | null;
  /** Si aún queda saldo. */
  balance_due_date?: string;
  payment_method: PaymentMethod;
  reference_code?: string | null;
  notes?: string | null;
  paid_at?: string | null;
}
