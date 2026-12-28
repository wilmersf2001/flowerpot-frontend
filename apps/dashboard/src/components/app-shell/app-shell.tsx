"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser, useHasPermission } from "@/features/tenant/auth";
import { NoBranchNotice } from "@/components/branch";
import type { PanelTarget } from "@/lib/domain";
import { NAV_BY_PANEL, TENANT_SETTINGS_NAV, type NavItem } from "./nav.config";
import { Sidebar } from "./sidebar";
import { SubscriptionNotice } from "./subscription-notice";
import { Topbar } from "./topbar";

/**
 * Chrome común de los dos paneles: sidebar (desktop) + topbar + contenido.
 * El panel lo resuelve `currentPanel()` en cada `layout.tsx`.
 */
export function AppShell({
  panel,
  children,
}: {
  panel: PanelTarget;
  children: React.ReactNode;
}) {
  const hasPermission = useHasPermission({ enabled: panel.kind === "tenant" });
  // El panel central no tiene sistema de permisos; solo el tenant se filtra.
  const items = useMemo(() => {
    const all = NAV_BY_PANEL[panel.kind];
    if (panel.kind === "central") return all;
    return all.filter((item: NavItem) => hasPermission(item.permission));
  }, [panel.kind, hasPermission]);

  const footerItems = useMemo(
    () =>
      panel.kind === "tenant"
        ? TENANT_SETTINGS_NAV.filter((item) => hasPermission(item.permission))
        : [],
    [panel.kind, hasPermission],
  );

  // Guarda de página (solo tenant): si el usuario entra a un módulo para el
  // que no tiene permiso (el login siempre manda a /members, o escribió la
  // URL), se lo lleva al primer módulo que sí puede ver, en vez de mostrar la
  // pantalla con "No se pudo cargar...". Si no tiene ninguno, se avisa.
  const pathname = usePathname();
  const router = useRouter();
  const { isLoading: userLoading } = useCurrentUser();
  const allowed = [...items, ...footerItems];
  const currentItem = useMemo(() => {
    if (panel.kind !== "tenant") return undefined;
    return [...NAV_BY_PANEL.tenant, ...TENANT_SETTINGS_NAV]
      .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0];
  }, [panel.kind, pathname]);
  const forbidden =
    panel.kind === "tenant" && !userLoading && !!currentItem && !hasPermission(currentItem.permission);
  const fallbackHref = allowed[0]?.href;

  useEffect(() => {
    if (forbidden && fallbackHref) router.replace(fallbackHref);
  }, [forbidden, fallbackHref, router]);

  return (
    <div className="flex min-h-svh">
      <Sidebar panel={panel.kind} items={items} footerItems={footerItems} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar panel={panel} items={items} footerItems={footerItems} />
        <main className="flex-1 p-4 md:p-6">
          {panel.kind === "tenant" ? <SubscriptionNotice /> : null}
          {panel.kind === "tenant" ? <NoBranchNotice /> : null}
          {!forbidden ? (
            children
          ) : fallbackHref ? null : (
            <p className="text-muted-foreground text-sm">
              Tu rol no tiene acceso a ningún módulo del panel. Pide al dueño del
              gimnasio que te asigne permisos.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
