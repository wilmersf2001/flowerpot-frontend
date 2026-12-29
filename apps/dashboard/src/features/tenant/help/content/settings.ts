import type { HelpArticle } from "../lib/help.types";

export const settings: HelpArticle = {
  slug: "configuracion",
  title: "Configuración",
  summary: "Datos de tu empresa y tu marca, textos de contratos y recibos, y el aviso diario de membresías por vencer.",
  category: "settings",
  permissions: ["settings.view"],
  routes: ["/settings"],
  keywords: ["empresa", "ruc", "razón social", "logo", "firma", "sello", "colores", "contrato", "recibo", "plantilla", "pdf", "documento", "correo", "aviso", "notificación", "vencimiento"],
  related: ["sedes", "primeros-pasos", "membresias"],
  sections: [
    {
      id: "empresa",
      heading: "Empresa y marca",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Configuración → Empresa y marca** llena **Razón social**, **Nombre comercial**, **RUC**, dirección, teléfono y correo.",
            "Completa el **Representante legal** (nombre y DNI): firma los contratos en nombre de la empresa.",
            "Elige tus **colores** y el **formato de documento**.",
            "Sube tus imágenes: **Logo principal**, **Logo alternativo** (para fondos de color), **Firma** y **Sello**. PNG o JPG de hasta 1 MB; se guardan al instante.",
            "Toca **Guardar cambios** y mira la **Vista previa del documento**.",
          ],
        },
        { type: "p", text: "Estos datos salen en todos los PDF: recibos, contratos, órdenes de compra y reportes de caja." },
      ],
    },
    {
      id: "documentos",
      heading: "Documentos y plantillas",
      blocks: [
        {
          type: "p",
          text: "Aquí cambias el título y el texto de cada documento: contrato de membresía, recibo de pago, contrato de trabajo, contrato de instructor, comprobante de venta, orden de compra y reporte de cierre de caja.",
        },
        {
          type: "list",
          items: [
            "En los contratos, separa las cláusulas con una línea en blanco.",
            "Los cambios aplican a los documentos que se generen desde ahora. Los ya emitidos no cambian: cada emisión es una copia fija.",
            "Si te equivocas, usa **Restablecer** para volver al texto original.",
            "En **Documentos emitidos** ves todos los PDF generados y puedes descargarlos de nuevo.",
          ],
        },
      ],
    },
    {
      id: "avisos",
      heading: "Aviso diario de membresías por vencer",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Configuración → Notificaciones** agrega los **correos que reciben el aviso** (por ejemplo, el del dueño y el de recepción).",
            "Elige **con cuántos días de anticipación** avisar, si **incluir también** las que vencieron hace poco y la **hora de envío**.",
            "Si quieres, marca **No enviar si no hay nadie**.",
            "Guarda y toca **Enviar prueba ahora** para ver cómo llega.",
            "Activa **Enviar el aviso diario**.",
          ],
        },
        { type: "p", text: "Cada día llega un correo con los socios por vencer, para llamarlos a tiempo. Combínalo con la pestaña **Por vencer** de [Membresías](/help/membresias)." },
      ],
    },
  ],
};
