import { formatDate } from "@/features/_shared";
import type { ExpiringMembershipRow } from "../lib/memberships.types";

/** "Vence hoy", "Vence en 3 días", "Venció hace 2 días". */
export function expiryLabel(daysLeft: number): string {
  if (daysLeft === 0) return "Vence hoy";
  if (daysLeft === 1) return "Vence mañana";
  if (daysLeft > 1) return `Vence en ${daysLeft} días`;
  const ago = Math.abs(daysLeft);
  return ago === 1 ? "Venció ayer" : `Venció hace ${ago} días`;
}

/**
 * Teléfono en formato internacional para wa.me. Un celular peruano de 9
 * dígitos (empieza en 9) recibe el prefijo 51; si ya trae código de país se
 * deja tal cual. `null` si no parece un número utilizable.
 */
export function internationalPhone(phone: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 9 && digits.startsWith("9")) return `51${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}

export function telHref(phone: string | null): string | null {
  const digits = (phone ?? "").replace(/[^\d+]/g, "");
  return digits.length >= 6 ? `tel:${digits}` : null;
}

/** Enlace de WhatsApp con un mensaje listo para enviar (el usuario lo revisa). */
export function whatsappHref(row: ExpiringMembershipRow): string | null {
  const phone = internationalPhone(row.member_phone);
  if (!phone) return null;

  const firstName = (row.member_name ?? "").split(" ")[0] || "";
  const when =
    row.days_left < 0
      ? `venció el ${formatDate(row.ends_at)}`
      : row.days_left === 0
        ? "vence hoy"
        : `vence el ${formatDate(row.ends_at)}`;
  const text =
    `Hola ${firstName}, te saludamos del gimnasio. Tu membresía ${row.plan_name} ${when}. ` +
    "¿Te ayudamos a renovarla para que sigas entrenando sin interrupciones?";

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
