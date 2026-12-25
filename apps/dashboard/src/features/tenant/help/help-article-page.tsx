"use client";

import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { ResourceHeader } from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import { canReadHelpArticle, findHelpArticle } from "./lib/help.registry";
import { HelpBlockView } from "./components/help-blocks";
import { PlanUsagePanel } from "./components/plan-usage-panel";

/** Un artículo: índice a un costado, secciones y artículos relacionados. */
export function HelpArticlePage({ slug }: { slug: string }) {
  const hasPermission = useHasPermission();
  const article = findHelpArticle(slug);

  if (!article) {
    return (
      <div className="flex max-w-3xl flex-col gap-4">
        <BackLink />
        <p className="rounded-xl border p-6 text-sm text-muted-foreground">Este artículo no existe o cambió de nombre.</p>
      </div>
    );
  }

  if (!canReadHelpArticle(article, (p) => hasPermission(p))) {
    return (
      <div className="flex max-w-3xl flex-col gap-4">
        <BackLink />
        <div className="flex items-start gap-3 rounded-xl border p-6 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" />
          Este artículo es sobre un módulo que tu usuario no tiene habilitado. Si lo necesitas, pide acceso al dueño del gimnasio.
        </div>
      </div>
    );
  }

  const related = (article.related ?? [])
    .map(findHelpArticle)
    .filter((item): item is NonNullable<typeof item> => !!item && canReadHelpArticle(item, (p) => hasPermission(p)));

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <ResourceHeader title={article.title} description={article.summary} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,48rem)_14rem]">
        <article className="flex min-w-0 flex-col gap-8">
          {article.slug === "tu-plan" ? <PlanUsagePanel /> : null}
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="text-lg font-semibold">{section.heading}</h2>
              {section.blocks.map((block, i) => (
                <HelpBlockView key={i} block={block} />
              ))}
            </section>
          ))}

          {related.length > 0 ? (
            <section className="flex flex-col gap-2 border-t pt-6">
              <h2 className="font-semibold">También te puede servir</h2>
              <ul className="flex flex-col gap-1">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/help/${item.slug}`} className="text-primary underline underline-offset-2">
                      {item.title}
                    </Link>
                    <span className="text-sm text-muted-foreground"> · {item.summary}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        <nav aria-label="En este artículo" className="hidden lg:block">
          <div className="sticky top-4 flex flex-col gap-2 text-sm">
            <span className="font-medium">En este artículo</span>
            {article.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="text-muted-foreground hover:text-foreground">
                {section.heading}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link href="/help" className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" />
      Centro de ayuda
    </Link>
  );
}
