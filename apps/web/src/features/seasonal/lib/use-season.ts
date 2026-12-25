"use client";

import { useSyncExternalStore } from "react";
import { getSeason, resolveSeasonId, type Season } from "./seasons";

const subscribe = () => () => {};

/** Id calculado en el navegador; es un string, así que el snapshot es estable. */
function clientSnapshot(): string | null {
  const preview = new URLSearchParams(window.location.search).get("tema");
  return resolveSeasonId(new Date(), preview);
}

/**
 * Temporada activa hoy. En el servidor y en la hidratación devuelve `null`
 * (nada que pintar) y en el navegador pasa a la temporada real, sin desajustes
 * de hidratación ni páginas cacheadas con la fecha equivocada.
 */
export function useSeason(): Season | null {
  const id = useSyncExternalStore(subscribe, clientSnapshot, () => null);
  return getSeason(id);
}
