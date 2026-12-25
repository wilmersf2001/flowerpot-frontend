import { Section } from "@/features/_shared";
import { getPublicPlans } from "../lib/plans.api";
import { getActivePromotions } from "../lib/promotion.api";
import { MoreLink } from "../../marketing/components/more-link";
import { PlansShowcase } from "./plans-showcase";

/**
 * Sección de precios. Server Component: obtiene planes y promociones en el
 * servidor (datos reales de `GET /plans` y `GET /public/promotions`, o el
 * respaldo si la API no responde) y delega la interacción promo → precio a
 * `PlansShowcase`. El plan del medio se marca como destacado.
 */
export async function PlansSection({
  showHeader = true,
  detailHref,
}: {
  showHeader?: boolean;
  /** Si se pasa, muestra el enlace "comparar planes" (home → /planes). */
  detailHref?: string;
} = {}) {
  const [plans, promotions] = await Promise.all([
    getPublicPlans(),
    getActivePromotions(),
  ]);
  const featuredIndex = plans.length >= 3 ? Math.floor(plans.length / 2) : -1;

  return (
    <Section
      id="planes"
      {...(showHeader
        ? {
            eyebrow: "Planes",
            title: "Precios claros, sin letra chica",
            description:
              "Elige según cuántas sedes y socios manejas. Cambia de plan cuando quieras; los datos se quedan contigo.",
          }
        : {})}
    >
      <PlansShowcase
        plans={plans}
        promotions={promotions}
        featuredIndex={featuredIndex}
      />
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Todos los planes incluyen 14 días de prueba, datos cifrados y soporte
        24/7. IGV incluido.
        {promotions.length > 0
          ? " Los precios con promoción son referenciales; el descuento se confirma al contratar."
          : ""}
      </p>
      {detailHref ? (
        <div className="mt-6 flex justify-center">
          <MoreLink href={detailHref}>Compara los planes en detalle</MoreLink>
        </div>
      ) : null}
    </Section>
  );
}
