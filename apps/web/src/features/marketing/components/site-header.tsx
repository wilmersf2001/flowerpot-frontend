import Link from "next/link";
import { Button } from "@repo/ui/button";
import { Container } from "@/features/_shared";
import { ADMIN_URL } from "@/lib/site";
import { BrandMark } from "./brand-mark";
import { getPublicSiteSettings } from "../lib/site-settings.api";
import { CampaignBanner } from "./campaign-banner";
import { NavLinks } from "./nav-links";
import { SectionNav } from "./section-nav";

/**
 * Cabecera fija del sitio, igual en todas las páginas: banner de campaña (si
 * hay uno vigente) + navegación principal. Enlaces absolutos: sirven en
 * cualquier página. Con `sectionNav` (solo la home) añade debajo el índice de
 * secciones de la página, que aparece al bajar del hero.
 */
export async function SiteHeader({ sectionNav = false }: { sectionNav?: boolean }) {
  const { banner } = await getPublicSiteSettings();

  return (
    <div className="sticky top-0 z-50">
      {banner ? <CampaignBanner banner={banner} /> : null}
    <header className="border-b border-border bg-background/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label={`${"Flowerpot"} — inicio`}>
            <BrandMark />
          </Link>

          <NavLinks />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex"
            asChild
          >
            <a href={ADMIN_URL}>Iniciar sesión</a>
          </Button>
          <Button size="sm" className="rounded-lg" asChild>
            <Link href="/planes">Empezar prueba</Link>
          </Button>
        </div>
      </Container>
    </header>
      {sectionNav ? <SectionNav /> : null}
    </div>
  );
}
