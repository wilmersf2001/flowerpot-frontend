"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@repo/ui/lib/utils";
import type { PanelKind } from "@/lib/session";
import { NAV_ICONS } from "./nav-icons";
import { buildSections, type NavItem } from "./nav.config";
import { SidebarNav } from "./sidebar-nav";

const PANEL_LABEL: Record<PanelKind, string> = {
  central: "Administración central",
  tenant: "Panel del gimnasio",
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Botón/enlace del riel: icono con etiqueta corta debajo y barra lateral si está activo. */
function RailButton({
  label,
  icon,
  active,
  ...rest
}: {
  label: string;
  icon: keyof typeof NAV_ICONS;
  active: boolean;
} & (
  { href: string; onClick?: never } | { href?: never; onClick: () => void }
)) {
  const Icon = NAV_ICONS[icon];
  const className = cn(
    "group relative flex w-14 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] leading-tight transition-colors",
    active
      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
  );
  const content = (
    <>
      {active ? (
        <span
          aria-hidden
          className="absolute -left-2 top-2 h-[calc(100%-1rem)] w-1 rounded-r-full bg-primary"
        />
      ) : null}
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="w-full truncate text-center">{label}</span>
    </>
  );

  return rest.href ? (
    <Link
      href={rest.href}
      title={label}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      title={label}
      aria-pressed={active}
      onClick={rest.onClick}
      className={className}
    >
      {content}
    </button>
  );
}

/**
 * Sidebar de dos niveles: un riel angosto con una entrada por sección y, a su
 * lado, el panel con los items de la sección elegida. Al navegar, el panel
 * vuelve a la sección de la página actual.
 */
export function Sidebar({
  panel,
  items,
  footerItems = [],
  subtitle,
}: {
  panel: PanelKind;
  items: NavItem[];
  /** Items de configuración: van al pie del riel, separados de los módulos diarios. */
  footerItems?: NavItem[];
  /** Texto bajo la marca; por defecto el nombre del panel. */
  subtitle?: string;
}) {
  const pathname = usePathname();
  const sections = useMemo(() => buildSections(items), [items]);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => setPicked(null), [pathname]);

  // Solo las secciones con más de un item abren panel; las de uno son enlace directo.
  const panelSections = sections.filter((s) => s.items.length > 1);
  const activeSection = sections.find((s) =>
    s.items.some((item) => isActive(pathname, item.href)),
  );
  const shown =
    panelSections.find((s) => s.id === picked) ??
    (activeSection && activeSection.items.length > 1
      ? activeSection
      : undefined) ??
    panelSections[0];

  return (
    <aside className="sticky top-0 hidden h-svh shrink-0 self-start border-r bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex w-[4.5rem] flex-col items-center border-r py-3">
        <div
          aria-hidden
          className="display-heading mb-3 flex size-9 items-center justify-center rounded-xl bg-primary text-lg text-primary-foreground"
        >
          F
        </div>
        <nav
          aria-label="Secciones"
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
        >
          {sections.map((section) =>
            section.items.length > 1 ? (
              <RailButton
                key={section.id}
                label={section.label}
                icon={section.icon}
                active={shown?.id === section.id}
                onClick={() => setPicked(section.id)}
              />
            ) : (
              <RailButton
                key={section.id}
                label={section.label}
                icon={section.icon}
                active={activeSection?.id === section.id}
                href={section.items[0]!.href}
              />
            ),
          )}
        </nav>
        {footerItems.length > 0 ? (
          <div className="mt-2 flex flex-col gap-1 border-t pt-2">
            {footerItems.map((item) => (
              <RailButton
                key={item.href}
                label={item.label}
                icon={item.icon}
                active={isActive(pathname, item.href)}
                href={item.href}
              />
            ))}
          </div>
        ) : null}
      </div>

      {shown ? (
        <div className="flex w-52 flex-col p-4">
          <div className="mb-5 px-2">
            <span className="display-heading text-lg text-primary">
              Flowerpot
            </span>
            <p className="display-label mt-1 text-[10px] text-muted-foreground">
              {subtitle ?? PANEL_LABEL[panel]}
            </p>
          </div>
          <p className="display-label mb-2 px-2 text-[10px] text-muted-foreground">
            {shown.label}
          </p>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SidebarNav items={shown.items} showGroupTitles={false} />
          </div>
        </div>
      ) : null}
    </aside>
  );
}
