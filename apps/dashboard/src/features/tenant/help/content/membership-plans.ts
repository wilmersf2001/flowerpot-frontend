import type { HelpArticle } from "../lib/help.types";

export const membershipPlans: HelpArticle = {
  slug: "planes-y-servicios",
  title: "Planes y servicios",
  summary: "Crea lo que vendes: planes con precio, duración, sedes y días de congelamiento, y los servicios que incluyen.",
  category: "start",
  permissions: ["plans.view"],
  routes: ["/membership-plans"],
  keywords: ["plan", "precio", "mensual", "trimestral", "anual", "duración", "sedes", "congelamiento", "servicio", "musculación", "cortesía", "gratis", "tarifa"],
  related: ["membresias", "primeros-pasos", "socios"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Un **plan** es lo que le vendes al socio: «Mensual S/ 120, 30 días». Un **servicio** es lo que incluye ese plan: musculación, clases, nutrición. Primero creas los servicios y luego los eliges dentro de cada plan.",
        },
      ],
    },
    {
      id: "quien",
      heading: "Quién puede usarlo",
      blocks: [
        { type: "p", text: "Ver, crear, editar y eliminar tienen cada uno su permiso. Normalmente solo el dueño o el administrador cambian precios." },
      ],
    },
    {
      id: "servicios",
      heading: "Crear un servicio",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Planes de membresía** abre la pestaña **Servicios**.",
            "Toca **Nuevo servicio**, ponle nombre y descripción.",
            "Guarda. Ya puedes incluirlo en tus planes.",
          ],
        },
      ],
    },
    {
      id: "crear",
      heading: "Crear un plan",
      blocks: [
        {
          type: "steps",
          items: [
            "En la pestaña **Planes** toca **Nuevo plan**.",
            "Pon **Nombre**, **Precio** y **Duración (días)**: 30 mensual, 90 trimestral, 365 anual.",
            "En **Días máximos de congelamiento** pon cuántos días en total puede pausar el socio. 0 = no se puede congelar.",
            "Elige el **Acceso a sedes** (mira abajo).",
            "Marca los **Servicios incluidos** y, si quieres, cuántos usos tiene cada uno.",
            "En **Orden** pon un número: los menores aparecen primero al vender.",
            "Guarda.",
          ],
        },
        {
          type: "p",
          text: "Un plan con precio **S/ 0** sirve para cortesías: la membresía nace activa sin cobrar nada.",
        },
      ],
    },
    {
      id: "sedes",
      heading: "Acceso a sedes",
      blocks: [
        {
          type: "list",
          items: [
            "**Todas las sedes:** entra a cualquier sede, incluso a las que crees después.",
            "**Sedes específicas:** solo a las sedes que marques en el plan.",
            "**Limitado:** el socio elige hasta N sedes al comprar. Pones el **Máximo de sedes** (no más de las que tienes).",
          ],
        },
      ],
    },
    {
      id: "cambios",
      heading: "Cambiar precios y desactivar planes",
      blocks: [
        {
          type: "list",
          items: [
            "Puedes editar un plan cuando quieras. Los cambios (precio, días, congelamiento) aplican **solo a las membresías nuevas**. Las ya vendidas conservan lo que se pactó.",
            "Para dejar de vender un plan, apágalo con el interruptor de la columna **Activo**. No se borra: las membresías que ya lo tienen siguen igual.",
            "Un plan desactivado no aparece al vender ni al renovar. Si renuevas una membresía de ese plan, elige otro.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Por ahora el sistema trabaja solo en soles (PEN).",
        },
      ],
    },
    {
      id: "mensajes",
      heading: "Mensajes que puedes ver",
      blocks: [
        {
          type: "errors",
          items: [
            { message: "Ya existe un plan con ese nombre.", fix: "Usa otro nombre, por ejemplo agrega «2027»." },
            { message: "Debes seleccionar al menos una sede.", fix: "Con «Sedes específicas» marca al menos una." },
            { message: "Debes indicar cuántas sedes puede elegir el cliente.", fix: "Con «Limitado» pon el máximo de sedes." },
            { message: "El máximo de sedes no puede superar las sedes registradas.", fix: "Pon un número igual o menor a tus sedes." },
            { message: "La duración debe ser al menos 1 día.", fix: "Revisa los días del plan." },
            { message: "Los días de congelamiento no pueden superar 365.", fix: "Pon un número menor." },
            { message: "El plan \"…\" ya no está disponible. Elige otro plan.", fix: "Al renovar, elige un plan activo." },
          ],
        },
      ],
    },
  ],
};
