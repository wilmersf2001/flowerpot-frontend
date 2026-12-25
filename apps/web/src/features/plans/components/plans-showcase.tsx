"use client";

import { useState } from "react";
import type { PublicPlan } from "../lib/plans.types";
import type { PublicPromotion } from "../lib/promotion.api";
import {
  discountedPriceLabel,
  promotionAppliesTo,
} from "../lib/promotion.price";
import { PlanCard } from "./plan-card";
import { PromoStrip } from "./promo-strip";

/**
 * Promociones + planes, unidos por una selección: la promo elegida actualiza el
 * precio de los planes que cubre y atenúa levemente a los que no. Arranca con
 * la que vence antes seleccionada; tocarla de nuevo la deselecciona.
 */
export function PlansShowcase({
  plans,
  promotions,
  featuredIndex,
}: {
  plans: PublicPlan[];
  promotions: PublicPromotion[];
  featuredIndex: number;
}) {
  const [selected, setSelected] = useState<string | null>(
    promotions[0]?.code ?? null,
  );
  const active = promotions.find((p) => p.code === selected) ?? null;

  return (
    <>
      {promotions.length > 0 ? (
        <PromoStrip
          promotions={promotions}
          selected={selected}
          onSelectAction={setSelected}
        />
      ) : null}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, i) => {
          const applies = active ? promotionAppliesTo(active, plan) : false;
          return (
            <PlanCard
              key={plan.id}
              plan={plan}
              featured={i === featuredIndex}
              promoLabel={applies && active ? `${active.discountLabel} OFF` : undefined}
              promoPrice={
                applies && active ? discountedPriceLabel(active, plan) : null
              }
              promoCode={applies && active ? active.code : undefined}
              dimmed={active !== null && !applies}
            />
          );
        })}
      </div>
    </>
  );
}
