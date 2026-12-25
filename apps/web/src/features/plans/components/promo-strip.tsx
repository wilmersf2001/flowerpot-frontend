"use client";

import { CalendarDays, Check, Flame, Users } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import type { PublicPromotion } from "../lib/promotion.api";
import { CopyCode } from "./copy-code";

const dateFormat = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: "America/Lima",
});

const DAY_MS = 86_400_000;

function untilLabel({ validUntil }: PublicPromotion): string {
  return validUntil ? dateFormat.format(new Date(validUntil)) : "";
}

/** "4 nov → 14 feb" / "Hasta el 14 feb". */
function formatValidity({ validFrom, validUntil }: PublicPromotion): string {
  if (!validUntil) return "Sin fecha de fin";
  const until = dateFormat.format(new Date(validUntil));
  return validFrom
    ? `${dateFormat.format(new Date(validFrom))} → ${until}`
    : `Hasta el ${until}`;
}

/** Urgencia: solo se muestra cuando de verdad queda poco. */
function urgencyLabel({ validUntil }: PublicPromotion): string | null {
  if (!validUntil) return null;
  const days = Math.ceil((Date.parse(validUntil) - Date.now()) / DAY_MS);
  if (days <= 1) return "¡Último día!";
  if (days <= 7) return `Vence en ${days} días`;
  return null;
}

/**
 * Franja de promociones: una ficha compacta por promo (se desliza en móvil) y,
 * debajo, el detalle de la seleccionada. Elegir una ficha actualiza los precios
 * de los planes que cubre. Es deliberadamente más liviana que las tarjetas de
 * plan para no competir con ellas.
 */
export function PromoStrip({
  promotions,
  selected,
  onSelectAction,
}: {
  promotions: PublicPromotion[];
  selected: string | null;
  onSelectAction: (code: string | null) => void;
}) {
  const active = promotions.find((p) => p.code === selected) ?? null;

  return (
    <div className="mx-auto mb-12 max-w-5xl">
      <p className="display-label mb-4 text-center text-xs text-primary">
        {promotions.length === 1
          ? "Promoción del momento"
          : "Promociones del momento · elige una y mira tu precio"}
      </p>

      <div
        role="group"
        aria-label="Promociones vigentes"
        className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
      >
        {promotions.map((promotion) => {
          const isSelected = promotion.code === selected;
          return (
            <button
              key={promotion.code}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectAction(isSelected ? null : promotion.code)}
              className={cn(
                "flex shrink-0 snap-start items-center gap-3 rounded-full border px-4 py-2 text-left transition-all duration-300",
                isSelected
                  ? "border-primary bg-primary/10 shadow-[0_0_28px_-10px_var(--primary)]"
                  : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/50",
              )}
            >
              <span
                className={cn(
                  "display-heading text-2xl leading-none transition-colors",
                  isSelected ? "text-primary" : "text-foreground",
                )}
              >
                {promotion.discountLabel}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-medium">
                  {promotion.name || promotion.code}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {untilLabel(promotion)
                    ? `hasta el ${untilLabel(promotion)}`
                    : promotion.code}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex size-5 items-center justify-center rounded-full border transition-all duration-300",
                  isSelected
                    ? "scale-100 border-primary bg-primary text-primary-foreground"
                    : "scale-90 border-border text-transparent",
                )}
              >
                <Check className="size-3" />
              </span>
            </button>
          );
        })}
      </div>

      {active ? <PromoDetail key={active.code} promotion={active} /> : null}
    </div>
  );
}

function PromoDetail({ promotion }: { promotion: PublicPromotion }) {
  const urgency = urgencyLabel(promotion);
  const fewLeft =
    promotion.remainingUses !== null && promotion.remainingUses <= 10;

  return (
    <div className="fp-pop mt-4 flex flex-col gap-4 rounded-lg border border-primary/30 bg-card/60 p-4 md:flex-row md:items-center md:justify-between md:gap-8">
      <div className="min-w-0">
        {promotion.description ? (
          <p className="text-sm text-muted-foreground">
            {promotion.description}
          </p>
        ) : null}
        <ul className="mt-3 flex flex-wrap gap-2 text-xs">
          {urgency ? (
            <Chip highlight icon={<Flame className="size-3.5" aria-hidden />}>
              {urgency}
            </Chip>
          ) : null}
          <Chip icon={<CalendarDays className="size-3.5" aria-hidden />}>
            {formatValidity(promotion)}
          </Chip>
          {promotion.firstTimeOnly ? (
            <Chip icon={<Users className="size-3.5" aria-hidden />}>
              Para nuevos clientes
            </Chip>
          ) : null}
          {promotion.remainingUses !== null ? (
            <Chip highlight={fewLeft}>
              {promotion.remainingUses === 1
                ? "¡Queda 1 cupo!"
                : `Quedan ${promotion.remainingUses} cupos`}
            </Chip>
          ) : null}
        </ul>
      </div>
      <div className="w-full shrink-0 md:w-64">
        <CopyCode code={promotion.code} />
      </div>
    </div>
  );
}

function Chip({
  icon,
  highlight = false,
  children,
}: {
  icon?: React.ReactNode;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        highlight
          ? "border-primary bg-primary/15 font-semibold text-primary"
          : "border-border bg-background/50 text-muted-foreground",
      )}
    >
      {icon}
      {children}
    </li>
  );
}
