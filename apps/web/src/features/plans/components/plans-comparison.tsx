import { Check, Minus } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Container } from "@/features/_shared";
import {
  billingSuffix,
  locationsLimitLabel,
  membersLimitLabel,
} from "../lib/plans.format";
import type { PublicPlan } from "../lib/plans.types";

/**
 * Tabla comparativa de planes para /planes: precio, límites y la unión de las
 * funciones de todos los planes, con ✓ o — según lo incluya cada uno. Todo sale
 * de los datos reales del plan (no hay texto propio que mantener).
 */
export function PlansComparison({ plans }: { plans: PublicPlan[] }) {
  if (plans.length < 2) return null;

  const features = Array.from(new Set(plans.flatMap((p) => p.features)));
  const featuredIndex = plans.length >= 3 ? Math.floor(plans.length / 2) : -1;

  return (
    <section
      id="comparar"
      aria-labelledby="comparar-titulo"
      className="scroll-mt-32 border-b border-border"
    >
      <Container className="py-20 sm:py-28">
        <h2
          id="comparar-titulo"
          className="display-heading max-w-2xl text-[clamp(1.75rem,4vw,2.75rem)]"
        >
          Compara qué incluye cada plan
        </h2>

        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-160 border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="w-1/3 py-4 pr-4 align-bottom" />
                {plans.map((plan, i) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={cn(
                      "px-4 py-4 align-bottom",
                      i === featuredIndex && "bg-primary/5",
                    )}
                  >
                    <span className="display-label block text-[13px] text-foreground">
                      {plan.name}
                    </span>
                    <span className="mt-1 block text-sm font-normal text-muted-foreground">
                      {plan.priceFormatted || "A medida"} {billingSuffix(plan)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Sedes">
                {plans.map((plan, i) => (
                  <Cell key={plan.id} highlight={i === featuredIndex}>
                    {locationsLimitLabel(plan)}
                  </Cell>
                ))}
              </Row>
              <Row label="Socios">
                {plans.map((plan, i) => (
                  <Cell key={plan.id} highlight={i === featuredIndex}>
                    {membersLimitLabel(plan)}
                  </Cell>
                ))}
              </Row>
              {features.map((feature) => (
                <Row key={feature} label={feature}>
                  {plans.map((plan, i) => (
                    <Cell key={plan.id} highlight={i === featuredIndex}>
                      {plan.features.includes(feature) ? (
                        <Check
                          className="size-4 text-primary"
                          aria-label="Incluido"
                        />
                      ) : (
                        <Minus
                          className="size-4 text-muted-foreground/50"
                          aria-label="No incluido"
                        />
                      )}
                    </Cell>
                  ))}
                </Row>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <tr className="border-b border-border align-middle">
      <th
        scope="row"
        className="py-4 pr-4 text-pretty text-sm font-medium text-foreground"
      >
        {label}
      </th>
      {children}
    </tr>
  );
}

function Cell({
  highlight,
  children,
}: {
  highlight: boolean;
  children: React.ReactNode;
}) {
  return (
    <td
      className={cn(
        "px-4 py-4 text-sm text-muted-foreground",
        highlight && "bg-primary/5",
      )}
    >
      {children}
    </td>
  );
}
