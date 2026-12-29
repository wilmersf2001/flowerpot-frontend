import type { HelpArticle } from "../lib/help.types";

export const branches: HelpArticle = {
  slug: "sedes",
  title: "Sedes",
  summary: "Crea tus locales, pon su precio de pase de día, desactívalos o elimínalos con seguridad.",
  category: "settings",
  permissions: ["branches.view"],
  routes: ["/branches"],
  keywords: ["sede", "local", "sucursal", "pase diario", "desactivar sede", "dirección"],
  related: ["tu-plan", "usuarios-y-roles", "visitas"],
  sections: [
    {
      id: "crear",
      heading: "Crear una sede",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Sedes** toca **Nueva sede**.",
            "Pon **Nombre** (sin repetir), dirección y teléfono (fijo o celular, de 6 a 9 dígitos).",
            "Si cobras pases de día, pon el **Precio del pase diario**.",
            "Guarda. Ahora asígnala a tus usuarios en [Usuarios](/help/usuarios-y-roles).",
          ],
        },
        { type: "p", text: "Tu plan define cuántas sedes puedes tener. Míralo en [Tu plan](/help/tu-plan)." },
      ],
    },
    {
      id: "desactivar",
      heading: "Desactivar o eliminar",
      blocks: [
        {
          type: "list",
          items: [
            "**Desactivar** la pausa: no se puede abrir su caja, vender, comprar ni asignarla. Antes cierra su caja.",
            "**Eliminar** la quita de la lista y deja de contar para tu plan. Puedes **Restaurarla** después.",
            "Siempre debe quedar al menos una sede activa.",
          ],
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
            { message: "Ya existe una sede con ese nombre.", fix: "Usa otro nombre." },
            { message: "Cierra la caja de esta sede antes de desactivarla.", fix: "Cierra su caja en **Caja**." },
            { message: "No puedes desactivar la única sede activa del gimnasio.", fix: "Activa otra sede primero." },
            { message: "No puedes eliminar la única sede del gimnasio.", fix: "Siempre debe existir una." },
            { message: "Tu plan … permite hasta … sede(s).", fix: "Elimina una sede que no uses o sube de plan." },
          ],
        },
      ],
    },
  ],
};
