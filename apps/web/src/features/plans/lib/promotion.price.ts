import type { PublicPlan } from "./plans.types";
import type { PublicPromotion } from "./promotion.api";

/** ¿La promoción cubre este plan? (`applicablePlans` vacío = todos). */
export function promotionAppliesTo(
  promotion: PublicPromotion,
  plan: PublicPlan,
): boolean {
  return (
    promotion.applicablePlans.length === 0 ||
    promotion.applicablePlans.includes(plan.id)
  );
}

/**
 * Precio referencial con el descuento aplicado, o `null` si no aplica o el plan
 * no tiene precio fijo. Es una vista previa: el descuento se confirma al
 * contratar.
 */
export function discountedPriceLabel(
  promotion: PublicPromotion,
  plan: PublicPlan,
): string | null {
  if (!promotionAppliesTo(promotion, plan) || plan.priceCents <= 0) return null;

  const cents =
    promotion.discountType === "percentage"
      ? plan.priceCents - Math.floor((plan.priceCents * promotion.discountValue) / 100)
      : plan.priceCents - promotion.discountValue;

  try {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: plan.currency || "PEN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Math.max(0, cents) / 100);
  } catch {
    return null;
  }
}
