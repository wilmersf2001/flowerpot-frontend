"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@repo/ui/lib/utils";
import { NAV_ICONS } from "./nav-icons";
import type { NavItem } from "./nav.config";

/** ¿La ruta actual cae dentro de este item? (`/members` activo en `/members/123`) */
function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav({
  items,
  orientation = "vertical",
  showGroupTitles = true,
}: {
  items: NavItem[];
  orientation?: "vertical" | "horizontal";
  /** `false` dentro del panel del riel, donde la sección ya tiene su título. */
  showGroupTitles?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "flex gap-1",
        orientation === "vertical"
          ? "flex-col"
          : "flex-row overflow-x-auto pb-1",
      )}
    >
      {items.map(({ href, label, icon, group }, index) => {
        const Icon = NAV_ICONS[icon];
        const active = isActive(pathname, href);
        // Título de sección solo en vertical y al cambiar de grupo.
        const showHeading =
          showGroupTitles &&
          orientation === "vertical" &&
          !!group &&
          group !== items[index - 1]?.group;
        return (
          <Fragment key={href}>
            {showHeading ? (
              <p className="display-label mb-1 mt-4 px-2 text-[10px] text-muted-foreground">
                {group}
              </p>
            ) : null}
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          </Fragment>
        );
      })}
    </nav>
  );
}
