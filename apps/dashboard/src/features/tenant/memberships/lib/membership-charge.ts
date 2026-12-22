import { fromCents } from "@/features/_shared/format";
import type { PaymentPreselectedMembership } from "@/features/tenant/payments/components/payment-form-dialog";
import type { MembershipRow } from "./memberships.types";

/** Permiso para registrar cobros; sin él no se ofrece "… y cobrar". */
export const CHARGE_PERMISSION = "payments.create_manual";

/** Pago con abonos y saldo por cobrar: se cobra con "Agregar abono". */
export interface MembershipBalance {
  id: number;
  balance_due: number;
  balance_due_date?: string | null;
}

/**
 * Saldo del pago ya iniciado de una membresía (si se canceló ya no se cobra).
 * `null` si aún no tiene pago (uno reembolsado no cuenta): se registra uno nuevo.
 */
export function toMembershipBalance(
  membership: MembershipRow,
): MembershipBalance | null {
  const payment = membership.payment;
  if (
    membership.status === "cancelled" ||
    !payment ||
    payment.gateway !== "manual" ||
    (payment.status !== "pending" && payment.status !== "partially_paid")
  ) {
    return null;
  }
  const balance = Math.round((payment.amount - payment.amount_paid) * 100) / 100;
  return balance > 0
    ? {
        id: payment.id,
        balance_due: balance,
        balance_due_date: payment.balance_due_date,
      }
    : null;
}

/**
 * Membresía pendiente (recién creada, renovada o de la lista) -> datos para abrir "Registrar pago".
 * `null` si no hay nada que cobrar (un plan gratis nace activo).
 */
export function toMembershipCharge(
  membership: MembershipRow,
  memberName?: string,
): PaymentPreselectedMembership | null {
  if (membership.status !== "pending") return null;
  return {
    id: membership.id,
    label:
      membership.member_name || memberName || String(membership.member_id),
    hint: membership.plan_name,
    amount:
      membership.plan_price_cents != null
        ? fromCents(membership.plan_price_cents).toFixed(2)
        : "",
  };
}
