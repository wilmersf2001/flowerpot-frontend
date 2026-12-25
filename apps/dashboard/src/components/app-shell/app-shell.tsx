"use client";

import { useMemo } from "react";
import { useHasPermission } from "@/features/tenant/auth";
import { NoBranchNotice } from "@/components/branch";
import type { PanelTarget } from "@/lib/domain";
import { NAV_BY_PANEL, TENANT_SETTINGS_NAV, type NavItem } from "./nav.config";
import { Sidebar } from "./sidebar";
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

  return (
    <div className="flex min-h-svh">
      <Sidebar panel={panel.kind} items={items} footerItems={footerItems} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar panel={panel} items={items} footerItems={footerItems} />
        <main className="flex-1 p-4 md:p-6">
          {panel.kind === "tenant" ? <NoBranchNotice /> : null}
          {children}
        </main>
      </div>
    </div>
  );
}
