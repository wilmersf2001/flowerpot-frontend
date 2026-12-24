import { Check } from "lucide-react";
import { Container } from "@/features/_shared";
import { PageIntro } from "./components/page-intro";
import { PageShell } from "./components/page-shell";
import { FEATURES, FEATURES_SECTION } from "./lib/marketing.content";
import { FEATURE_DETAILS } from "./lib/pages.content";

/** Página /producto: cada función con su detalle (la home solo las resume). */
export function ProductPage() {
  return (
    <PageShell>
      <PageIntro
        eyebrow={FEATURES_SECTION.eyebrow}
        title={FEATURES_SECTION.title}
        description={FEATURES_SECTION.description}
      />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-24">
          <ol className="flex flex-col divide-y divide-border border-y border-border">
            {FEATURES.map(({ icon: Icon, title, description }, i) => (
              <li
                key={title}
                id={`funcion-${i + 1}`}
                className="scroll-mt-32 grid gap-6 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <span className="display-label text-[12px] text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Icon className="size-5.5 text-primary" strokeWidth={2} />
                  </div>
                  <h2 className="display-heading mt-4 text-[clamp(1.5rem,3vw,2.25rem)]">
                    {title}
                  </h2>
                  <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
                <ul className="flex flex-col gap-3 self-center">
                  {(FEATURE_DETAILS[i] ?? []).map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <Check
                        className="mt-0.5 size-5 shrink-0 text-primary"
                        aria-hidden
                      />
                      <span className="text-pretty text-muted-foreground">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </PageShell>
  );
}
