import { formatDate } from "@/features/_shared";
import { localDateOffset } from "@/features/_shared/format";
import { internationalPhone } from "@/features/tenant/memberships/components/expiring-contact";
import { formatSoles } from "./payments.constants";
import type { PaymentRow } from "./payments.types";

/** Saldo por cobrar: lo mínimo para avisar y para abrir "Agregar abono". */
export interface BalanceInfo {
  balance_due: number;
  /** `YYYY-MM-DD` prometido por el socio, o `null` si no se acordó fecha. */
  balance_due_date?: string | null;
}

/** Día `day` del mes actual + `monthOffset` (`0` = último del mes anterior). */
function dayOfMonth(monthOffset: number, day: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Atajos de fecha, siempre posteriores a hoy. */
export function dueDateShortcuts(): { label: string; date: string }[] {
  const today = localDateOffset(0);
  const midMonth = dayOfMonth(0, 15);
  const monthEnd = dayOfMonth(1, 0);
  return [
    { label: "En 7 días", date: localDateOffset(7) },
    { label: "En 15 días", date: localDateOffset(15) },
    { label: "Quincena", date: midMonth > today ? midMonth : dayOfMonth(1, 15) },
    { label: "Fin de mes", date: monthEnd > today ? monthEnd : dayOfMonth(2, 0) },
  ];
}

/** La fecha prometida ya pasó (se compara por día local). */
export function isOverdue(dueDate: string | null | undefined): boolean {
  return Boolean(dueDate) && dueDate! < localDateOffset(0);
}

/** "quedó en pagar el 15 ene 2027", "debía pagar el…", "debe pagar hoy". */
export function dueDateLabel(dueDate: string | null | undefined): string {
  if (!dueDate) return "sin fecha acordada";
  if (dueDate === localDateOffset(0)) return "quedó en pagar hoy";
  return isOverdue(dueDate)
    ? `debía pagar el ${formatDate(dueDate)}`
    : `quedó en pagar el ${formatDate(dueDate)}`;
}

/** Recordatorio por WhatsApp listo para revisar y enviar. */
export function balanceWhatsappHref(row: PaymentRow): string | null {
  const phone = internationalPhone(row.member_phone ?? null);
  if (!phone) return null;

  const firstName = (row.member_name ?? "").split(" ")[0] || "";
  const when = !row.balance_due_date
    ? ""
    : row.balance_due_date === localDateOffset(0)
      ? ", que acordamos para hoy"
      : `, que acordamos para el ${formatDate(row.balance_due_date)}`;
  const text =
    `Hola ${firstName}, te saludamos del gimnasio. Te recordamos que tienes un saldo de ` +
    `${formatSoles(row.balance_due)} de tu plan ${row.membership_plan_name ?? ""}${when}. ¡Gracias!`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
