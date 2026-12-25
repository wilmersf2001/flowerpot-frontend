/** Ruta del recurso en la API (el `apiClient` le antepone `/api/proxy`). */
export const MEMBERSHIPS_ENDPOINT = "/memberships";

/** Tamaño de página por defecto del list de membresías. */
export const MEMBERSHIPS_PER_PAGE = 10;

/** Estados admitidos por el backend (`UpdateMembershipRequest.status`). */
export const MEMBERSHIP_STATUSES = [
  "active",
  "expired",
  "cancelled",
  "pending",
  "frozen",
] as const;

/** Etiqueta legible de cada estado. */
export const MEMBERSHIP_STATUS_LABELS: Record<
  (typeof MEMBERSHIP_STATUSES)[number],
  string
> = {
  active: "Activa",
  expired: "Expirada",
  cancelled: "Cancelada",
  pending: "Pendiente",
  frozen: "Congelada",
};

/**
 * Estado inicial al crear (`StoreMembershipRequest.status`): siempre pendiente
 * de pago. Se activa cuando el pago queda completo (o al crearla, si el plan
 * es gratis); con abonos parciales sigue pendiente.
 */
export const MEMBERSHIP_CREATE_STATUSES = ["pending"] as const;

/**
 * Cambios de estado permitidos al editar (espejo de
 * `UpdateMembershipRequest::ALLOWED_TRANSITIONS`): solo cancelar. "Activa"
 * llega con el pago, "Expirada" la pone el sistema al vencer, y una
 * cancelada/expirada no se reactiva: se crea otra.
 */
export const MEMBERSHIP_STATUS_TRANSITIONS: Record<
  (typeof MEMBERSHIP_STATUSES)[number],
  readonly (typeof MEMBERSHIP_STATUSES)[number][]
> = {
  pending: ["cancelled"],
  active: ["cancelled"],
  frozen: ["cancelled"],
  expired: [],
  cancelled: [],
};

/** Motivos de cancelación (`memberships.cancellation_reason`, para analytics). */
export const MEMBERSHIP_CANCELLATION_REASONS = [
  "price",
  "moving",
  "health",
  "schedule",
  "dissatisfaction",
  "other",
] as const;

export const MEMBERSHIP_CANCELLATION_REASON_LABELS: Record<
  (typeof MEMBERSHIP_CANCELLATION_REASONS)[number],
  string
> = {
  price: "Muy caro",
  moving: "Se muda de ciudad",
  health: "Problemas de salud",
  schedule: "Horarios incompatibles",
  dissatisfaction: "Insatisfacción con el servicio",
  other: "Otro",
};

/** Motivos de congelamiento (`MembershipFreeze::REASONS`). */
export const MEMBERSHIP_FREEZE_REASONS = [
  "travel",
  "health",
  "work",
  "personal",
  "other",
] as const;

export const MEMBERSHIP_FREEZE_REASON_LABELS: Record<
  (typeof MEMBERSHIP_FREEZE_REASONS)[number],
  string
> = {
  travel: "Viaje",
  health: "Salud o lesión",
  work: "Trabajo",
  personal: "Motivo personal",
  other: "Otro",
};

/** Permiso para congelar y reactivar. */
export const FREEZE_PERMISSION = "members.freeze";

/** Ventana para la fecha de inicio (igual que `StoreMembershipRequest`). */
export const MEMBERSHIP_START_MAX_DAYS_IN_PAST = 7;
export const MEMBERSHIP_START_MAX_DAYS_IN_FUTURE = 30;

/* ── Seguimiento de por vencer ── */

export const FOLLOW_UP_CHANNELS = ["whatsapp", "call", "in_person", "email", "sms"] as const;

export const FOLLOW_UP_CHANNEL_LABELS: Record<(typeof FOLLOW_UP_CHANNELS)[number], string> = {
  whatsapp: "WhatsApp",
  call: "Llamada",
  in_person: "En persona",
  email: "Correo",
  sms: "SMS",
};

export const FOLLOW_UP_OUTCOMES = [
  "will_renew",
  "thinking",
  "no_answer",
  "not_interested",
  "wrong_number",
  "other",
] as const;

export const FOLLOW_UP_OUTCOME_LABELS: Record<(typeof FOLLOW_UP_OUTCOMES)[number], string> = {
  will_renew: "Renovará",
  thinking: "Lo está pensando",
  no_answer: "No contestó",
  not_interested: "No renovará",
  wrong_number: "Dato errado",
  other: "Otro",
};

/** Resultados que cierran el seguimiento (no hay a quién volver a llamar). */
export const FOLLOW_UP_CLOSING_OUTCOMES: readonly string[] = ["will_renew", "not_interested"];

export const RENEWAL_RISK_LABELS = {
  high: "Riesgo alto",
  medium: "Riesgo medio",
  low: "Riesgo bajo",
} as const;

/** Ventanas de días hacia adelante del filtro de por vencer. */
export const EXPIRING_WINDOWS = [3, 7, 15, 30] as const;
