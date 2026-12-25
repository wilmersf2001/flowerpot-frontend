import type { MemberDebt } from "@/features/tenant/memberships";

/** Resultado de `POST /checkin` (`CheckInResult` en la API). */
export type CheckInStatus =
  | "success"
  | "already_checked_in"
  | "not_found"
  | "inactive"
  | "no_membership"
  | "frozen"
  | "branch_denied";

/** Cuerpo de `POST /checkin`: el código del QR del socio. */
export interface CheckInInput {
  qr_code: string;
  branch_id: number;
  source: "qr";
}

/** `data` de la respuesta (`CheckInResource`). */
export interface CheckInData {
  status: CheckInStatus;
  member: { id: number; full_name: string; dni: string } | null;
  membership: {
    id: number;
    plan_name: string;
    ends_at: string;
    days_remaining: number;
  } | null;
  /** Debe parte de un pago: entra, pero se avisa. */
  debt: MemberDebt | null;
}

/** Lo que muestra la pantalla de recepción por cada intento. */
export interface CheckInOutcome {
  /** Clave para la lista de "últimos intentos". */
  key: string;
  at: Date;
  code: string;
  status: CheckInStatus | "error";
  message: string;
  data: CheckInData | null;
}
