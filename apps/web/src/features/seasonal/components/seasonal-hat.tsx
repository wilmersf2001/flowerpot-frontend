"use client";

import { useSeason } from "../lib/use-season";

/**
 * Gorro navideño sobre una palabra. Va dentro de un contenedor `relative` y
 * posicionado en `em`, así que escala con el titular y no mueve el texto
 * (no ocupa espacio en el flujo). Solo se pinta en temporadas con `effects.hat`.
 */
export function SeasonalHat() {
  const season = useSeason();
  if (!season?.effects.hat) return null;

  return (
    <svg
      viewBox="0 0 100 88"
      aria-hidden
      className="pointer-events-none absolute -left-[0.12em] -top-[0.15em] w-[0.54em] -scale-x-100 -rotate-[14deg] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
    >
      {/* Gorro */}
      <path
        d="M12 66 C14 34 34 12 64 10 C76 9 86 16 90 27 C80 24 72 30 74 44 C75 52 78 60 82 66 Z"
        fill="#dc2626"
      />
      {/* Sombra del pliegue */}
      <path
        d="M52 12 C46 30 48 50 56 66 L82 66 C78 60 75 52 74 44 C72 30 80 24 90 27 C86 16 76 9 64 10 C60 10 56 11 52 12 Z"
        fill="#b91c1c"
        opacity="0.55"
      />
      {/* Borde de piel */}
      <rect x="5" y="58" width="88" height="22" rx="11" fill="#f8fafc" />
      <rect
        x="5"
        y="72"
        width="88"
        height="8"
        rx="4"
        fill="#e2e8f0"
        opacity="0.7"
      />
      {/* Pompón */}
      <circle cx="90" cy="26" r="10" fill="#f8fafc" />
      <circle cx="87" cy="23" r="3.5" fill="#fff" opacity="0.9" />
    </svg>
  );
}
