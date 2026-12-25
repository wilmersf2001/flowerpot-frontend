import type { HelpArticle } from "../lib/help.types";

export const sales: HelpArticle = {
  slug: "ventas",
  title: "Ventas",
  summary: "Vende productos en recepción: el stock baja y el dinero entra a caja en un solo paso.",
  category: "daily",
  permissions: ["store.view"],
  routes: ["/sales"],
  keywords: ["venta", "tienda", "vender", "producto", "anular venta", "devolución", "recibo", "stock"],
  related: ["inventario", "caja"],
  sections: [
    {
      id: "vender",
      heading: "Registrar una venta",
      blocks: [
        {
          type: "steps",
          items: [
            "Revisa arriba que esté elegida la sede correcta: el stock baja de esa sede.",
            "En **Ventas** toca **Nueva venta**.",
            "Agrega los productos y la cantidad de cada uno.",
            "Elige el **socio** si es uno; déjalo vacío para un visitante.",
            "Elige el **método de pago** y, si es Yape, Plin o transferencia, la referencia.",
            "Guarda. El stock baja al instante y el ingreso entra a caja.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "En **efectivo** necesitas la caja de hoy abierta. Lo digital se registra siempre.",
        },
      ],
    },
    {
      id: "anular",
      heading: "Anular una venta",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú de la venta elige **Anular**.",
            "Escribe el motivo y confirma.",
            "El stock vuelve a la sede y el ingreso se revierte en caja. Si esa caja ya cerró, la corrección entra en la de hoy.",
          ],
        },
        { type: "p", text: "Una venta se anula aquí, no desde Caja. Solo se anulan ventas completadas, una sola vez." },
      ],
    },
    {
      id: "mensajes",
      heading: "Mensajes que puedes ver",
      blocks: [
        {
          type: "errors",
          items: [
            { message: "Stock insuficiente para: …", fix: "No hay tantas unidades en esta sede. Revisa el stock en **Inventario**." },
            { message: "No hay una caja abierta en esta sede: ábrela para vender en efectivo.", fix: "Abre la caja o cobra por un canal digital." },
            { message: "No repitas el mismo producto en dos líneas: agrupa la cantidad en una sola.", fix: "Suma la cantidad en una línea." },
            { message: "La sede está desactivada: actívala para vender.", fix: "Activa la sede en **Sedes**." },
            { message: "Esta venta ya fue anulada anteriormente.", fix: "No hay nada más que hacer." },
            { message: "El motivo de anulación es obligatorio.", fix: "Explica por qué la anulas." },
          ],
        },
      ],
    },
  ],
};
