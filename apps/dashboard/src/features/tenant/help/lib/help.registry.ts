import type { HelpArticle, HelpCategory } from "./help.types";
import { gettingStarted } from "../content/getting-started";
import { yourPlan } from "../content/your-plan";
import { members } from "../content/members";
import { memberships } from "../content/memberships";
import { payments } from "../content/payments";
import { cashRegister } from "../content/cash-register";
import { attendance } from "../content/attendance";
import { visits } from "../content/visits";
import { leads } from "../content/leads";
import { classes } from "../content/classes";
import { membershipPlans } from "../content/membership-plans";
import { expenses } from "../content/expenses";
import { staff } from "../content/staff";
import { instructors } from "../content/instructors";
import { users } from "../content/users";
import { inventory } from "../content/inventory";
import { sales } from "../content/sales";
import { equipment } from "../content/equipment";
import { devices } from "../content/devices";
import { settings } from "../content/settings";
import { branches } from "../content/branches";
import { activity } from "../content/activity";
import { reports } from "../content/reports";
import { faq } from "../content/faq";

export const HELP_ARTICLES: HelpArticle[] = [
  gettingStarted,
  yourPlan,
  members,
  memberships,
  payments,
  cashRegister,
  attendance,
  visits,
  leads,
  classes,
  membershipPlans,
  expenses,
  staff,
  instructors,
  users,
  inventory,
  sales,
  equipment,
  devices,
  settings,
  branches,
  activity,
  reports,
  faq,
];

export const HELP_CATEGORIES: { id: HelpCategory; label: string; description: string }[] = [
  { id: "start", label: "Para empezar", description: "Deja tu gimnasio listo para trabajar." },
  { id: "daily", label: "El día a día", description: "Lo que usas en recepción todos los días." },
  { id: "management", label: "Gestión", description: "Personal, inventario, reportes y control." },
  { id: "settings", label: "Configuración", description: "Datos de la empresa, documentos y avisos." },
];

export function findHelpArticle(slug: string): HelpArticle | undefined {
  return HELP_ARTICLES.find((article) => article.slug === slug);
}

/** Artículo de la pantalla actual (la ruta más específica gana). */
export function helpArticleForPath(pathname: string): HelpArticle | undefined {
  let best: { article: HelpArticle; length: number } | undefined;
  for (const article of HELP_ARTICLES) {
    for (const route of article.routes) {
      const matches = pathname === route || pathname.startsWith(`${route}/`);
      if (matches && (!best || route.length > best.length)) best = { article, length: route.length };
    }
  }
  return best?.article;
}

/** Quita tildes y mayúsculas: "membresía" encuentra "membresia". */
export function normalizeHelpText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Texto donde busca el buscador: título, resumen, palabras clave y contenido. */
export function helpSearchText(article: HelpArticle): string {
  const body = article.sections.flatMap((section) => [
    section.heading,
    ...section.blocks.flatMap((block) => {
      switch (block.type) {
        case "p":
        case "note":
          return [block.text];
        case "steps":
        case "list":
          return block.items;
        case "qa":
          return block.items.flatMap((item) => [item.q, item.a]);
        case "errors":
          return block.items.flatMap((item) => [item.message, item.fix]);
      }
    }),
  ]);
  return normalizeHelpText([article.title, article.summary, ...article.keywords, ...body].join(" "));
}

export function canReadHelpArticle(article: HelpArticle, hasPermission: (permission: string) => boolean): boolean {
  return !article.permissions?.length || article.permissions.some(hasPermission);
}
