import type {
  BaseListParams,
  ListFilters,
} from "@/features/_shared/list-params";
import {
  MEMBERSHIP_CANCELLATION_REASONS,
  MEMBERSHIP_CREATE_STATUSES,
  MEMBERSHIP_FREEZE_REASONS,
  MEMBERSHIP_STATUSES,
} from "./memberships.constants";

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];
export type MembershipCancellationReason =
  (typeof MEMBERSHIP_CANCELLATION_REASONS)[number];
export type MembershipFreezeReason =
  (typeof MEMBERSHIP_FREEZE_REASONS)[number];
export type MembershipCreateStatus =
  (typeof MEMBERSHIP_CREATE_STATUSES)[number];

/**
 * Cuerpo de `POST /memberships` (`StoreMembershipRequest`). El backend calcula
 * `ends_at` a partir de `starts_at` + la duración del plan; no se envía.
 */
export interface CreateMembershipInput {
  member_id: number;
  membership_plan_id: number;
  starts_at: string;
  status?: MembershipCreateStatus;
  notes?: string | null;
  /** Sedes elegidas por el cliente (solo planes `limited`). */
  branches?: number[];
}

/**
 * Cuerpo de `PATCH /memberships/{id}` (`UpdateMembershipRequest`). El backend
 * no deja cambiar socio, plan ni vigencia una vez creada la membresía.
 */
export interface UpdateMembershipInput {
  status?: MembershipStatus;
  notes?: string | null;
  /** Obligatorio al pasar `status` a `cancelled`. */
  cancellation_reason?: MembershipCancellationReason;
}

/**
 * Cuerpo de `POST /memberships/{id}/renew` (`RenewMembershipRequest`). Todo
 * opcional: sin plan se repite el actual (y sus sedes). La fecha de inicio la
 * calcula el backend (día siguiente al fin, u hoy si ya venció).
 */
export interface RenewMembershipInput {
  membership_plan_id?: number;
  notes?: string | null;
  /** Solo si el plan nuevo es `limited` y distinto del actual. */
  branches?: number[];
}

/**
 * Cuerpo de `POST /memberships/{id}/cancel` (`CancelMembershipRequest`).
 * Con `refund: true` también devuelve el dinero del pago.
 */
export interface CancelMembershipInput {
  cancellation_reason: MembershipCancellationReason;
  refund?: boolean;
  /**
   * Canal real por donde sale el dinero (`cash`, `yape`, `plin`, `transfer`,
   * `pos`); puede ser distinto al del cobro. No aplica a Culqi.
   */
  refund_method?: string | null;
  /** Nº de operación de la devolución (Yape, transferencia…). */
  reference_code?: string | null;
  notes?: string | null;
}

/** Cuerpo de `POST /memberships/{id}/freeze` (`FreezeMembershipRequest`). */
export interface FreezeMembershipInput {
  /** Día de regreso (ya puede entrar), `YYYY-MM-DD`. */
  resumes_on: string;
  reason: MembershipFreezeReason;
  notes?: string | null;
}

/** Efecto de congelar, sin guardar (`GET /memberships/{id}/freeze-preview`). */
export interface MembershipFreezePreview {
  /** Primer día congelado: hoy, o mañana si ya entró hoy. */
  starts_on: string;
  max_days: number;
  used_days: number;
  available_days: number;
  max_resumes_on: string;
  current_ends_at: string;
  /** `null` mientras no se envía fecha de regreso. */
  days: number | null;
  new_ends_at: string | null;
  /** Reservas de clases que se cancelarían. */
  reservations: {
    id: number;
    class_name: string | null;
    date: string;
    start_time: string;
  }[];
  /** Membresías en cola que se correrían los mismos días. */
  queued: {
    id: number;
    plan_name: string;
    starts_at: string;
    new_starts_at: string;
  }[];
}

/** Cupo de congelamiento y pausa en curso (`Membership::freezeSummary`). */
export interface MembershipFreezeSummary {
  max_days: number;
  used_days: number;
  available_days: number;
  current: {
    starts_on: string;
    resumes_on: string;
    days: number;
    reason: MembershipFreezeReason;
  } | null;
}

/** Último pago de la membresía, tal como lo resume `GET /memberships`. */
export interface MembershipPaymentSummary {
  id: number;
  status: string;
  gateway: "manual" | "culqi" | string;
  /** Montos en la unidad principal (soles). */
  amount: number;
  amount_paid: number;
  /** Cuándo quedó en pagar el saldo. */
  balance_due_date?: string | null;
  paid_at: string | null;
  methods: string[];
  /** Completado, o abono parcial manual: se puede devolver. */
  refundable: boolean;
}

/** Saldo del socio que se avisa al marcar asistencia (`Payment::toDebt`). */
export interface MemberDebt {
  payment_id: number;
  membership_id: number;
  membership_status: string | null;
  plan_name: string | null;
  /** En soles. */
  balance_due: number;
  balance_due_date: string | null;
  is_overdue: boolean;
}

/** Sin filtros extra por ahora: declara aquí los que soporte `GET /memberships`. */
export interface MembershipListParams extends BaseListParams {
  without_payment?: 1;
  /** Solo membresías que admiten pagos (activas o pendientes). */
  payable?: 1;
  /** Uno o varios estados separados por coma (`"active,pending"`). */
  status?: string;
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type MembershipFilters = ListFilters<MembershipListParams>;

/** Fila de `GET /memberships` — `MembershipResource`, tal cual la manda la API. */
export interface MembershipRow {
  id: number;
  member_id: number;
  member_name?: string;
  plan_name: string;
  plan_price_formatted: string;
  /** Precio numérico del plan; si la API no lo manda se lee de `plan_price_formatted`. */
  plan_price_cents?: number;
  /** Duración del plan contratado (para calcular la vigencia al renovar). */
  plan_duration_days?: number;
  starts_at: string;
  ends_at: string;
  days_remaining: number;
  /** `false` si está pagada pero su fecha de inicio aún no llega (no da acceso). */
  has_started?: boolean;
  is_expired: boolean;
  status: string;
  /** Membresía de la que esta es renovación (`null` si fue un alta). */
  renewed_from_id?: number | null;
  /** Activa o expirada y sin otra membresía posterior: muestra "Renovar". */
  can_renew?: boolean;
  freeze?: MembershipFreezeSummary;
  /** Activa, ya empezada y con días de congelamiento disponibles. */
  can_freeze?: boolean;
  /** Último pago (sin los fallidos), o `null` si no tiene. */
  payment?: MembershipPaymentSummary | null;
  /** Aún no los expone `MembershipResource`; el formulario de edición los lee. */
  membership_plan_id?: number;
  notes?: string | null;
  cancellation_reason?: MembershipCancellationReason | null;
  /** Modo de acceso a sedes del plan; solo `limited` permite cambiar de sede. */
  branch_access?: "all" | "specific" | "limited";
  /** Tope de sedes elegibles (planes `limited`). */
  max_branches?: number | null;
  /** Sedes elegidas por el cliente. */
  branches?: { id: number; name: string }[];
}

/** Pago de una membresía dentro del historial del socio. */
export interface MembershipHistoryPayment {
  id: number;
  status: string;
  /** Montos en la unidad principal (soles), no en céntimos. */
  amount: number;
  amount_paid: number;
  paid_at: string | null;
  /** Métodos usados en sus abonos (`cash`, `yape`…). */
  methods: string[];
  /** Devoluciones: por dónde salió el dinero y cuándo. */
  refunds: {
    amount: number;
    method: string;
    reference: string | null;
    refunded_at: string | null;
  }[];
}

/** Un punto de la línea de tiempo (`MembershipHistoryItemResource`). */
export interface MembershipHistoryItem {
  id: number;
  member_id: number;
  membership_plan_id: number;
  plan_name: string;
  plan_price_formatted: string;
  plan_price_cents: number;
  plan_duration_days: number;
  starts_at: string;
  ends_at: string;
  days_remaining: number;
  has_started: boolean;
  is_expired: boolean;
  status: string;
  cancellation_reason: MembershipCancellationReason | null;
  notes: string | null;
  renewed_from_id: number | null;
  can_renew: boolean;
  attendances_count: number;
  created_by_name: string | null;
  created_at: string | null;
  freezes: {
    id: number;
    starts_on: string;
    resumes_on: string;
    /** `null` = sigue congelada. */
    ended_on: string | null;
    days: number;
    reason: MembershipFreezeReason;
    notes: string | null;
    frozen_by_name: string | null;
    /** `null` en una pausa terminada = se reactivó sola. */
    ended_by_name: string | null;
  }[];
  payments: MembershipHistoryPayment[];
}

/** `GET /members/{id}/memberships`: historial completo de un socio. */
export interface MemberMembershipHistory {
  member: {
    id: number;
    full_name: string;
    dni: string | null;
    phone: string | null;
    email: string | null;
  };
  summary: {
    total_memberships: number;
    renewals: number;
    member_since: string | null;
    total_paid_formatted: string | null;
    total_attendances: number;
    /** Membresía vigente hoy, si tiene. */
    current_membership_id: number | null;
  };
  /** De la más reciente a la más antigua. */
  timeline: MembershipHistoryItem[];
}

/** Cuerpo de `PUT /memberships/{id}/branches` (`UpdateMembershipBranchesRequest`). */
export interface UpdateMembershipBranchesInput {
  /** Reemplaza las sedes elegidas: de 1 a `max_branches`, sin repetir. */
  branches: number[];
}

/* ── Seguimiento de por vencer (`GET /memberships/expiring`) ── */

export type FollowUpChannel = "call" | "whatsapp" | "email" | "sms" | "in_person";
export type FollowUpOutcome =
  | "will_renew"
  | "thinking"
  | "no_answer"
  | "not_interested"
  | "wrong_number"
  | "other";
export type RenewalRisk = "high" | "medium" | "low";
export type ExpiringStage = "not_contacted" | "contacted" | "due" | "will_renew" | "lost";

/** Un contacto con el socio (`MembershipFollowUpResource`). */
export interface MembershipFollowUp {
  id: number;
  membership_id: number;
  channel: FollowUpChannel;
  outcome: FollowUpOutcome;
  note: string | null;
  next_contact_at: string | null;
  contacted_at: string;
  user_name?: string | null;
}

/** Fila de la lista por vencer (`ExpiringMembershipResource`). */
export interface ExpiringMembershipRow {
  id: number;
  member_id: number;
  member_name: string | null;
  member_dni: string | null;
  member_phone: string | null;
  member_email: string | null;
  member_photo_url: string | null;
  branch_name: string | null;
  membership_plan_id: number;
  plan_name: string;
  plan_price_cents: number | null;
  plan_duration_days: number | null;
  status: string;
  starts_at: string;
  ends_at: string;
  /** Negativo = ya venció hace N días. */
  days_left: number;
  can_renew: boolean;
  /** Asistencias en los últimos 30 días. */
  recent_attendances: number;
  last_attendance_at: string | null;
  risk: RenewalRisk;
  /** Saldo pendiente del plan actual (soles). */
  balance_due: number;
  last_follow_up: MembershipFollowUp | null;
}

export interface ExpiringListParams extends BaseListParams {
  /** Días hacia adelante (por defecto 7). */
  days?: number;
  /** Días hacia atrás para las recién vencidas (por defecto 7; 0 = ninguna). */
  expired_days?: number;
  stage?: ExpiringStage;
}

/** Conteos por tramo (`GET /memberships/expiring/summary`). */
export interface ExpiringSummary {
  total: number;
  today: number;
  within_3_days: number;
  within_7_days: number;
  later: number;
  expired: number;
  not_contacted: number;
  due: number;
  will_renew: number;
  lost: number;
  days: number;
  expired_days: number;
}

export interface CreateFollowUpInput {
  channel: FollowUpChannel;
  outcome: FollowUpOutcome;
  note?: string | null;
  next_contact_at?: string | null;
}
