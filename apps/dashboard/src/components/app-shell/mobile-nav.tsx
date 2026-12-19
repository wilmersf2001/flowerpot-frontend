"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@repo/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/dialog";
import { LogoutButton } from "@/components/logout-button";
import type { NavItem } from "./nav.config";
import { SidebarNav } from "./sidebar-nav";

/** Menú lateral desplegable: sustituye al sidebar por debajo de `md`. */
export function MobileNav({
  items,
  footerItems,
  children,
}: {
  items: NavItem[];
  footerItems: NavItem[];
  /** Badges de gimnasio y plan, que en móvil no caben en la barra superior. */
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 md:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="left-0 top-0 flex h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-4 bg-sidebar p-4 text-sidebar-foreground sm:rounded-none">
        <div className="px-2 pr-8">
          <DialogTitle className="display-heading text-lg text-primary">
            Flowerpot
          </DialogTitle>
          <DialogDescription className="sr-only">
            Menú de navegación
          </DialogDescription>
          <div className="mt-3 flex flex-wrap gap-2">{children}</div>
        </div>

        {/* Al elegir un destino se cierra el menú. */}
        <div
          className="min-h-0 flex-1 overflow-y-auto"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <SidebarNav items={items} />
          {footerItems.length > 0 ? (
            <div className="mt-4 border-t pt-4">
              <p className="display-label mb-2 px-2 text-[10px] text-muted-foreground">
                Sistema
              </p>
              <SidebarNav items={footerItems} />
            </div>
          ) : null}
        </div>

        <LogoutButton />
      </DialogContent>
    </Dialog>
  );
}
