"use client";

import { useEffect, useState } from "react";
import { cn } from "@repo/ui/lib/utils";
import { HOME_SECTIONS } from "../lib/marketing.content";

/**
 * Índice de secciones de la home ("En esta página"). Vive pegado bajo la
 * navegación principal y solo aparece al bajar del hero, para no sentirse
 * como un segundo menú: el navbar lleva a las páginas, esto mueve dentro de
 * la home. Resalta la sección que se está viendo.
 */
export function SectionNav() {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = HOME_SECTIONS.map((s) => s.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    // La sección que cruza la franja central del viewport es la activa.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
        visible ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="overflow-hidden">
        <nav
          aria-label="En esta página"
          className="flex items-center gap-1 overflow-x-auto border-b border-border bg-card/80 px-4 py-1.5 backdrop-blur-md md:justify-center"
        >
          <span className="display-label mr-2 hidden shrink-0 text-[10px] text-muted-foreground/70 lg:inline">
            En esta página
          </span>
          {HOME_SECTIONS.map(({ label, href }) => {
            const isActive = active === href.slice(1);
            return (
              <a
                key={href}
                href={href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {label}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
