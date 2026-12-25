"use client";

import { useState } from "react";
import Link from "next/link";
import { Gift, Sparkles } from "lucide-react";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { Container } from "@/features/_shared";
import { CopyCode, type PublicPromotion } from "@/features/plans";
import { useSeason } from "../lib/use-season";

/**
 * Regalo del pie de página: cerrado se mueve de vez en cuando; al abrirlo
 * muestra la promoción vigente con su código copiable. Solo existe en las
 * temporadas con `effects.gift`; fuera de ellas no pinta nada.
 */
export function SeasonalGift({
  promotion,
}: {
  promotion: PublicPromotion | null;
}) {
  const season = useSeason();
  const [open, setOpen] = useState(false);

  if (!season?.effects.gift) return null;

  return (
    <div className="border-b border-border bg-card/40">
      <Container className="py-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="regalo-temporada"
            className="group flex items-center gap-4 text-left"
          >
            <span
              className={cn(
                "relative flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300",
                open ? "scale-90" : "fp-gift group-hover:scale-110",
              )}
            >
              {!open ? (
                <span className="fp-live absolute inset-0 rounded-full" />
              ) : null}
              {open ? (
                <Sparkles className="relative size-6" aria-hidden />
              ) : (
                <Gift className="relative size-6" aria-hidden />
              )}
            </span>
            <span>
              <span className="display-label block text-[13px] text-foreground">
                {open ? season.giftTitle : `Tienes un regalo de ${season.label}`}
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {open ? "Aprovéchalo antes de que termine." : "Haz clic para abrirlo"}
              </span>
            </span>
          </button>

          {open ? (
            <div
              id="regalo-temporada"
              className="fp-pop flex flex-1 flex-col gap-4 rounded-lg border border-primary/40 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              {promotion ? (
                <>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-baseline gap-2">
                      <span className="display-heading text-3xl text-primary">
                        {promotion.discountLabel} OFF
                      </span>
                      <span className="text-sm font-medium">
                        {promotion.name}
                      </span>
                    </p>
                    {promotion.description ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {promotion.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex w-full shrink-0 flex-col gap-2 sm:w-64">
                    <CopyCode code={promotion.code} />
                    <Button size="sm" className="rounded-lg" asChild>
                      <Link href="/planes">Ver planes</Link>
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {season.giftFallback}
                </p>
              )}
            </div>
          ) : null}
        </div>
      </Container>
    </div>
  );
}
