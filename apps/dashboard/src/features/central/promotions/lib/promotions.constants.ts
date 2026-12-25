import type { StatusMap } from "@/features/_shared";

/** Ruta del recurso en la API (el `apiClient` le antepone `/api/proxy`). */
export const PROMOTIONS_ENDPOINT = "/promotions";
export const PROMOTIONS_PER_PAGE = 10;

/** Valores que acepta el backend en `discount_type`. */
export const PROMOTION_DISCOUNT_TYPES = ["percentage", "fixed_amount"] as const;

export const PROMOTION_DISCOUNT_TYPE_LABELS: Record<
  (typeof PROMOTION_DISCOUNT_TYPES)[number],
  string
> = {
  percentage: "Porcentaje (%)",
  fixed_amount: "Monto fijo (S/)",
};

/** Estado calculado por el backend (`status` de la promoción). */
export const PROMOTION_STATUS_MAP: StatusMap = {
  active: { label: "Vigente", tone: "success" },
  upcoming: { label: "Próxima", tone: "info" },
  expired: { label: "Vencida", tone: "neutral" },
  exhausted: { label: "Agotada", tone: "warning" },
  inactive: { label: "Desactivada", tone: "neutral" },
};
