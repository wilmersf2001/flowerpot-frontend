"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { ResourceHeader, SearchInput } from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  canReadHelpArticle,
  helpSearchText,
  normalizeHelpText,
} from "./lib/help.registry";

/** Centro de ayuda: buscador y artículos por tema. Cada quien ve los de lo que puede usar. */
export function HelpIndexPage() {
  const hasPermission = useHasPermission();
  const [search, setSearch] = useState("");

  const visible = useMemo(
    () => HELP_ARTICLES.filter((article) => canReadHelpArticle(article, (p) => hasPermission(p))),
    [hasPermission],
  );
  const term = normalizeHelpText(search.trim());
  const results = term
    ? visible.filter((article) => term.split(/\s+/).every((word) => helpSearchText(article).includes(word)))
    : visible;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <ResourceHeader
        title="Centro de ayuda"
        description="Cómo usar cada módulo, paso a paso, con los casos que pueden pasar en tu gimnasio."
      />
      <SearchInput value={search} onChangeAction={setSearch} placeholder="Busca tu duda: congelar, abono, cerrar caja…" />

      {results.length === 0 ? (
        <p className="rounded-xl border p-6 text-sm text-muted-foreground">
          No encontramos artículos con «{search.trim()}». Prueba con otra palabra.
        </p>
      ) : null}

      {HELP_CATEGORIES.map((category) => {
        const articles = results.filter((article) => article.category === category.id);
        if (articles.length === 0) return null;
        return (
          <section key={category.id} className="flex flex-col gap-3">
            <div>
              <h2 className="font-semibold">{category.label}</h2>
              <p className="text-sm text-muted-foreground">{category.description}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {articles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/help/${article.slug}`}
                  className="group flex items-start justify-between gap-3 rounded-xl border p-4 transition-colors hover:border-primary/60 hover:bg-muted/40"
                >
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">{article.title}</span>
                    <span className="text-sm text-muted-foreground">{article.summary}</span>
                  </span>
                  <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <p className="text-sm text-muted-foreground">
        Estamos sumando más módulos. Si no encuentras tu duda, escríbenos a soporte.
      </p>
    </div>
  );
}
