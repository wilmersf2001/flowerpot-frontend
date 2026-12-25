"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { useHasPermission } from "@/features/tenant/auth";
import { canReadHelpArticle, helpArticleForPath } from "../lib/help.registry";

/** Botón "?" de la barra superior: abre la ayuda de la pantalla actual. */
export function HelpButton() {
  const pathname = usePathname();
  const hasPermission = useHasPermission();
  const article = helpArticleForPath(pathname);
  const target = article && canReadHelpArticle(article, (p) => hasPermission(p)) ? article : undefined;
  const label = target ? `Ayuda: ${target.title}` : "Centro de ayuda";

  return (
    <Link
      href={target ? `/help/${target.slug}` : "/help"}
      aria-label={label}
      title={label}
      className="flex size-9 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <CircleHelp className="size-4" />
    </Link>
  );
}
