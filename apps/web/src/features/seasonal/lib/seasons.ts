/**
 * Temporadas del sitio. Todo vive en el frontend (sin base de datos): cada
 * temporada tiene un rango de fechas y los efectos que activa. Para sumar una
 * (San Valentín, Fiestas Patrias…) basta añadir una entrada a `SEASONS`.
 *
 * Las fechas se evalúan en el navegador, con la fecha de Lima: las páginas de
 * Next se guardan en caché y calcularlo en el servidor dejaría la nieve puesta
 * después de que termine la temporada.
 */

export interface SeasonEffects {
  /** Nieve cayendo sobre toda la página. */
  snow?: boolean;
  /** Gorro de Santa sobre la palabra clave del titular de la home. */
  hat?: boolean;
  /** Regalo en el pie de página que, al abrirse, muestra la promoción vigente. */
  gift?: boolean;
}

interface MonthDay {
  month: number; // 1-12
  day: number;
}

export interface Season {
  id: string;
  label: string;
  /** Inicio y fin inclusivos. Si `end` es anterior a `start`, cruza el año. */
  start: MonthDay;
  end: MonthDay;
  effects: SeasonEffects;
  /** Texto del regalo cuando se abre. */
  giftTitle?: string;
  /** Mensaje si no hay promoción vigente. */
  giftFallback?: string;
}

export const SEASONS: Season[] = [
  {
    id: "navidad",
    label: "Navidad",
    start: { month: 12, day: 1 },
    end: { month: 1, day: 6 },
    effects: { snow: true, gift: true, hat: true },
    giftTitle: "Un regalo de Navidad para tu gimnasio",
    giftFallback: "Felices fiestas de parte del equipo Flowerpot.",
  },
];

const TIME_ZONE = "America/Lima";

/** Mes y día de una fecha vistos desde Lima. */
function limaMonthDay(date: Date): MonthDay {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  return {
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

const ordinal = ({ month, day }: MonthDay) => month * 100 + day;

function isWithin(today: MonthDay, { start, end }: Season): boolean {
  const t = ordinal(today);
  const s = ordinal(start);
  const e = ordinal(end);
  return s <= e ? t >= s && t <= e : t >= s || t <= e;
}

/**
 * Id de la temporada activa hoy (o `null`). `preview` (`?tema=navidad`) fuerza
 * una temporada para probarla fuera de fecha.
 */
export function resolveSeasonId(
  date: Date,
  preview?: string | null,
): string | null {
  if (preview) {
    return SEASONS.some((s) => s.id === preview) ? preview : null;
  }
  const today = limaMonthDay(date);
  return SEASONS.find((s) => isWithin(today, s))?.id ?? null;
}

export function getSeason(id: string | null): Season | null {
  return SEASONS.find((s) => s.id === id) ?? null;
}
