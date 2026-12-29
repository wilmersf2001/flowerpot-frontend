import { featureLabel } from "./plans.feature-labels";
import type { PublicPlan } from "./plans.types";

/**
 * Planes de respaldo: se usan solo si `GET /plans` no responde (API caída en
 * local, timeout en build, etc.). Así la landing SIEMPRE renderiza una sección
 * de precios coherente. Deben coincidir con `PlanSeeder` de la API. Los datos reales, cuando hay API, siempre ganan.
 */
export const FALLBACK_PLANS: PublicPlan[] = [
  {
    id: "basico",
    name: "Básico",
    slug: "basico",
    description: "Ideal para gimnasios pequeños que están empezando.",
    priceFormatted: "S/ 99",
    priceCents: 9900,
    currency: "PEN",
    billingPeriod: "monthly",
    maxLocations: 1,
    maxMembers: 200,
    hasUnlimitedMembers: false,
    hasUnlimitedLocations: false,
    sortOrder: 1,
    features: ["check_in_qr", "reportes_basicos"].map(featureLabel),
  },
  {
    id: "pro",
    name: "Pro",
    slug: "pro",
    description: "Para gimnasios en crecimiento con múltiples sedes.",
    priceFormatted: "S/ 199",
    priceCents: 19900,
    currency: "PEN",
    billingPeriod: "monthly",
    maxLocations: 3,
    maxMembers: 500,
    hasUnlimitedMembers: false,
    hasUnlimitedLocations: false,
    sortOrder: 2,
    features: ["check_in_qr", "check_in_zkteco", "reportes_avanzados", "multisede"].map(featureLabel),
  },
  {
    id: "enterprise",
    name: "Enterprise",
    slug: "enterprise",
    description: "Sin límites. Para cadenas de gimnasios.",
    priceFormatted: "S/ 399",
    priceCents: 39900,
    currency: "PEN",
    billingPeriod: "monthly",
    maxLocations: -1,
    maxMembers: -1,
    hasUnlimitedMembers: true,
    hasUnlimitedLocations: true,
    sortOrder: 3,
    features: ["check_in_qr", "check_in_zkteco", "reportes_avanzados", "multisede"].map(featureLabel),
  },
];
