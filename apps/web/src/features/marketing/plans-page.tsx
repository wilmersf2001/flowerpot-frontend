import { PlansComparison, PlansSection, getPublicPlans } from "@/features/plans";
import { PageIntro } from "./components/page-intro";
import { PageShell } from "./components/page-shell";
import { MoreLink } from "./components/more-link";
import { Container } from "@/features/_shared";
import { PLANS_PAGE } from "./lib/pages.content";

/** Página /planes: promociones, planes con precio y tabla comparativa. */
export async function PlansPage() {
  const plans = await getPublicPlans();
  return (
    <PageShell>
      <PageIntro
        eyebrow={PLANS_PAGE.eyebrow}
        title={PLANS_PAGE.title}
        description={PLANS_PAGE.description}
      />
      <div className="border-b border-border">
        <PlansSection showHeader={false} />
      </div>
      <PlansComparison plans={plans} />
      <Container className="border-b border-border py-10 text-center">
        <MoreLink href="/preguntas-frecuentes#general">
          ¿Dudas sobre precios o facturación? Revisa las preguntas frecuentes
        </MoreLink>
      </Container>
    </PageShell>
  );
}
