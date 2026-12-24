import { Container } from "@/features/_shared";

/**
 * Encabezado de las páginas propias (/producto, /hardware, /socios, /planes…).
 * Mismo patrón que /seguridad y /preguntas-frecuentes: línea lima + eyebrow,
 * un único `h1` y la bajada.
 */
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="bg-brand-glow pointer-events-none absolute inset-0" />
      <Container className="relative py-16 sm:py-24">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-primary" />
          <span className="display-label text-[12px] text-primary">
            {eyebrow}
          </span>
        </div>
        <h1 className="display-heading mt-6 max-w-3xl text-[clamp(2rem,5.5vw,3.75rem)]">
          {title}
        </h1>
        <p className="mt-6 max-w-xl text-pretty leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      </Container>
    </section>
  );
}
