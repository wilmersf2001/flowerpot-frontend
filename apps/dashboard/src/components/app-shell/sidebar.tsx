"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@repo/ui/lib/utils";
import type { PanelKind } from "@/lib/session";
import { NAV_ICONS } from "./nav-icons";
import { buildSections, type NavItem, type NavSection } from "./nav.config";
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

const COLLAPSE_KEY = "flowerpot.sidebar.collapsed";

/** Contenido del panel de una sección: marca, título y sus items. */
function SectionPanel({
  section,
  subtitle,
}: {
  section: NavSection;
  subtitle: string;
}) {
  return (
    <div className="flex h-full w-52 flex-col p-4">
      <div className="mb-5 px-2">
        <span className="display-heading text-lg text-primary">Flowerpot</span>
        <p className="display-label mt-1 text-[10px] text-muted-foreground">
          {subtitle}
        </p>
      </div>
      <p className="display-label mb-2 px-2 text-[10px] text-muted-foreground">
        {section.label}
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav items={section.items} showGroupTitles={false} />
      </div>
    </div>
  );
}

/**
 * Sidebar de dos niveles: un riel angosto con una entrada por sección y, a su
 * lado, el panel con los items de la sección elegida. El panel se puede
 * minimizar (queda solo el riel); minimizado, elegir una sección abre el panel
 * como flotante hasta navegar o hacer clic fuera.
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
  const asideRef = useRef<HTMLElement>(null);
  const sections = useMemo(() => buildSections(items), [items]);
  const [picked, setPicked] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  // Evita animar el ancho en la primera carga, cuando se lee la preferencia guardada.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* sin almacenamiento: queda expandido */
    }
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    setPicked(null);
    try {
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      /* la preferencia solo vale para esta sesión */
    }
  }

  useEffect(() => setPicked(null), [pathname]);

  // Minimizado, el flotante se cierra con clic fuera o Escape.
  useEffect(() => {
    if (!collapsed || picked === null) return;
    function onPointerDown(event: MouseEvent) {
      if (!asideRef.current?.contains(event.target as Node)) setPicked(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPicked(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [collapsed, picked]);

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
  const flyout = collapsed ? panelSections.find((s) => s.id === picked) : undefined;
  // Minimizado no hay panel fijo: se resalta la sección abierta o, si no, la actual.
  const highlightedId = collapsed ? (picked ?? activeSection?.id) : shown?.id;
  const panelSubtitle = subtitle ?? PANEL_LABEL[panel];
  const hasPanel = panelSections.length > 0;

  return (
    <aside
      ref={asideRef}
      className="sticky top-0 z-30 hidden h-svh shrink-0 self-start border-r bg-sidebar text-sidebar-foreground md:flex"
    >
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
                active={highlightedId === section.id}
                onClick={() =>
                  setPicked(collapsed && picked === section.id ? null : section.id)
                }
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

      {hasPanel && shown ? (
        <div
          className={cn(
            "overflow-hidden",
            ready && "transition-[width] duration-300 ease-in-out",
            collapsed ? "w-0" : "w-52",
          )}
          aria-hidden={collapsed}
          inert={collapsed}
        >
          <SectionPanel section={shown} subtitle={panelSubtitle} />
        </div>
      ) : null}

      {flyout ? (
        <div className="absolute left-[4.5rem] top-0 h-full border-r bg-sidebar shadow-xl animate-in fade-in-0 slide-in-from-left-2">
          <SectionPanel section={flyout} subtitle={panelSubtitle} />
        </div>
      ) : null}

      {hasPanel ? (
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expandir menú" : "Minimizar menú"}
          title={collapsed ? "Expandir menú" : "Minimizar menú"}
          className="absolute -right-3 top-5 z-10 flex size-6 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft
            className={cn(
              "size-3.5 transition-transform duration-300",
              collapsed && "rotate-180",
            )}
          />
        </button>
      ) : null}
    </aside>
  );
}
