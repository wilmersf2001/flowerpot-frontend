/**
 * Artículos del centro de ayuda. Se escriben como datos (no Markdown) para que
 * el texto quede tipado, se muestre con el estilo del panel y se pueda filtrar
 * por permisos. En los textos se admite **negrita** y [enlaces](/help/otro).
 */

export type HelpCategory = "start" | "daily" | "management" | "settings";

export type HelpBlock =
  | { type: "p"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "list"; items: string[] }
  /** Preguntas "¿Qué pasa si…?" con su respuesta. */
  | { type: "qa"; items: { q: string; a: string }[] }
  | { type: "note"; tone: "info" | "warning"; text: string }
  /** Mensajes que muestra el sistema, con el texto exacto y qué hacer. */
  | { type: "errors"; items: { message: string; fix: string }[] };

export interface HelpSection {
  /** Ancla del índice del artículo. */
  id: string;
  heading: string;
  blocks: HelpBlock[];
}

export interface HelpArticle {
  slug: string;
  title: string;
  summary: string;
  category: HelpCategory;
  /**
   * Permisos que dan acceso al módulo: basta con tener uno. Sin permisos, el
   * artículo lo ve cualquiera. El dueño los ve todos.
   */
  permissions?: string[];
  /** Pantallas del panel donde el botón "?" abre este artículo. */
  routes: string[];
  /** Palabras que también encuentra el buscador. */
  keywords: string[];
  sections: HelpSection[];
  related?: string[];
}
