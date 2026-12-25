// Solo se importa desde Server Components. Lectura pura de `/public/promotions`.
const API_BASE = process.env.API_INTERNAL_URL ?? "http://localhost:8000/api";

export interface PublicPromotion {
  code: string;
  name: string;
  description: string;
  /** Ej.: "30%" o "S/. 50.00" (viene formateado del backend si existe). */
  discountLabel: string;
  /** "percentage" (1-100) o "fixed_amount" (centavos). */
  discountType: string;
  discountValue: number;
  validFrom: string | null;
  validUntil: string | null;
  /** Solo para gimnasios que contratan por primera vez. */
  firstTimeOnly: boolean;
  /** Cupos que quedan; `null` si no hay límite. */
  remainingUses: number | null;
  /** IDs de planes a los que aplica; vacío = todos. */
  applicablePlans: string[];
}

function discountLabel(raw: Record<string, unknown>): string {
  if (raw.discount_formatted) return String(raw.discount_formatted);
  const value = Number(raw.discount_value);
  if (!Number.isFinite(value) || value <= 0) return "";
  return raw.discount_type === "percentage"
    ? `${value}%`
    : `S/ ${(value / 100).toFixed(0)}`;
}

function toPromotion(raw: unknown): PublicPromotion | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;

  const code = String(p.code ?? "").trim();
  const label = discountLabel(p);
  if (!code || !label) return null;

  const until = typeof p.valid_until === "string" ? p.valid_until : null;
  if (until && Date.parse(until) < Date.now()) return null;

  const remaining = p.remaining_uses;

  return {
    code,
    name: String(p.name ?? "").trim(),
    description: String(p.description ?? "").trim(),
    discountLabel: label,
    discountType: String(p.discount_type ?? ""),
    discountValue: Number(p.discount_value) || 0,
    validFrom: typeof p.valid_from === "string" ? p.valid_from : null,
    validUntil: until,
    firstTimeOnly: p.first_time_only === true,
    remainingUses:
      typeof remaining === "number" && Number.isFinite(remaining)
        ? remaining
        : null,
    applicablePlans: Array.isArray(p.applicable_plans)
      ? p.applicable_plans.map(String)
      : [],
  };
}

/**
 * Promociones vigentes para la sección de planes (cache del backend: 1 min),
 * ordenadas por la que vence antes. Devuelve `[]` si no hay o si la API falla.
 */
export async function getActivePromotions(): Promise<PublicPromotion[]> {
  try {
    const res = await fetch(`${API_BASE}/public/promotions`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];

    const body: unknown = await res.json();
    const list =
      body && typeof body === "object" && "data" in body
        ? (body as { data: unknown }).data
        : body;
    if (!Array.isArray(list)) return [];

    return list
      .map(toPromotion)
      .filter((p): p is PublicPromotion => p !== null);
  } catch {
    return [];
  }
}
