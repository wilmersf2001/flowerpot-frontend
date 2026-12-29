"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@repo/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@repo/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@repo/ui/dialog";
import { NAV_ICONS } from "./nav-icons";
import type { NavItem } from "./nav.config";

/** Sin tildes ni mayúsculas, para que "operacion" encuentre "Operación". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Buscador "Ir a…" (Ctrl/⌘ + K). Lista solo lo que el usuario puede ver: recibe
 * los mismos items ya filtrados por permisos que usa el sidebar.
 */
export function CommandPalette({
  items,
  footerItems,
}: {
  items: NavItem[];
  footerItems: NavItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    for (const item of [
      ...items,
      ...footerItems.map((i) => ({ ...i, group: "Sistema" })),
    ]) {
      const key = item.group ?? "Inicio";
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()];
  }, [items, footerItems]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2 text-muted-foreground"
        onClick={() => setOpen(true)}
        aria-label="Buscar en el menú"
      >
        <Search className="size-4" />
        <span className="hidden md:inline">Buscar…</span>
        <kbd className="hidden rounded border bg-muted px-1.5 text-[10px] font-medium md:inline">
          Ctrl K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[18%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">Ir a…</DialogTitle>
          <DialogDescription className="sr-only">
            Busca un módulo y presiona Enter para abrirlo.
          </DialogDescription>
          <Command
            filter={(value, search) =>
              normalize(value).includes(normalize(search)) ? 1 : 0
            }
          >
            <CommandInput placeholder="Ir a… (Socios, Ventas, Caja)" />
            <CommandList className="max-h-[320px]">
              <CommandEmpty>Sin resultados.</CommandEmpty>
              {groups.map(([group, groupItems]) => (
                <CommandGroup key={group} heading={group}>
                  {groupItems.map((item) => {
                    const Icon = NAV_ICONS[item.icon];
                    return (
                      <CommandItem
                        key={item.href}
                        value={`${item.label} ${group}`}
                        onSelect={() => go(item.href)}
                      >
                        <Icon
                          className="size-4 text-muted-foreground"
                          aria-hidden
                        />
                        {item.label}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
