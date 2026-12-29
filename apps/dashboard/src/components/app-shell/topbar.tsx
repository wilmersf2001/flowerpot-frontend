import { Badge } from "@repo/ui/badge";
import type { PanelTarget } from "@/lib/domain";
import { BranchSwitcher } from "@/components/branch";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { HelpButton } from "@/features/tenant/help";
import { CommandPalette } from "./command-palette";
import { MobileNav } from "./mobile-nav";
import type { NavItem } from "./nav.config";
import { PlanBadge } from "./plan-badge";

/**
 * Barra superior: visible siempre. Bajo `md` el sidebar se oculta, así que aquí
 * vive el botón del menú; los badges y "Cerrar sesión" pasan dentro de él.
 */
export function Topbar({
  panel,
  items,
  footerItems,
}: {
  panel: PanelTarget;
  items: NavItem[];
  footerItems: NavItem[];
}) {
  const badges =
    panel.kind === "tenant" ? (
      <>
        <Badge tone="success">Gimnasio · {panel.slug}</Badge>
        <PlanBadge />
      </>
    ) : (
      <Badge tone="neutral">SaaS</Badge>
    );

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 md:gap-3 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav items={items} footerItems={footerItems}>
          {badges}
        </MobileNav>
        <div className="hidden items-center gap-2 md:flex">{badges}</div>
        {panel.kind === "tenant" ? (
          <div className="min-w-0">
            <BranchSwitcher />
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <CommandPalette items={items} footerItems={footerItems} />
        {panel.kind === "tenant" ? <HelpButton /> : null}
        <ThemeToggle />
        <div className="hidden w-32 md:block">
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
