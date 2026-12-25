"use client";

import { useSeason } from "../lib/use-season";
import { Snowfall } from "./snowfall";

/** Efectos globales de la temporada activa (hoy: nieve). Se monta en el layout. */
export function SeasonalEffects() {
  const season = useSeason();
  return season?.effects.snow ? <Snowfall /> : null;
}
