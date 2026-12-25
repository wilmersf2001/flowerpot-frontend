import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { CtaSection } from "./cta-section";

/**
 * Marco común de las páginas propias: header, contenido, CTA final y footer.
 * Cada página aporta solo su `PageIntro` y sus bloques.
 */
export function PageShell({
  withCta = true,
  children,
}: {
  withCta?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col">
        {children}
        {withCta ? <CtaSection /> : null}
      </main>
      <SiteFooter />
    </>
  );
}
