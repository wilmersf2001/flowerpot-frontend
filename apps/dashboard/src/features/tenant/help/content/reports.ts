import type { HelpArticle } from "../lib/help.types";

export const reports: HelpArticle = {
  slug: "reportes-y-exportaciones",
  title: "Reportes y exportaciones",
  summary: "Dónde descargar cada Excel y PDF: socios, pagos, vencimientos, cierres de caja, recibos y contratos.",
  category: "management",
  routes: [],
  keywords: ["reporte", "excel", "pdf", "descargar", "exportar", "recibo", "contrato", "cierre de caja", "kardex", "informe"],
  related: ["socios", "pagos", "caja", "configuracion"],
  sections: [
    {
      id: "excel",
      heading: "Archivos Excel",
      blocks: [
        {
          type: "list",
          items: [
            "**Socios** (en [Socios](/help/socios) → **Exportar socios**): datos, plan, días que le quedan, deuda y última visita. Eliges la sede elegida o todas tus sedes.",
            "**Pagos** (en [Pagos](/help/pagos) → **Exportar pagos**): tres hojas, Pagos, Abonos y Devoluciones, entre las fechas que elijas.",
            "**Por vencer** (en [Membresías](/help/membresias) → pestaña **Por vencer** → **Exportar Excel**): los socios que vencen pronto, para llamarlos.",
            "**Reportes del Dashboard** (**Exportar Excel**): financiero, cobranza, operaciones, retención, leads y kardex de inventario.",
          ],
        },
        { type: "p", text: "Cada Excel tiene como máximo 20 000 filas. Si te pasas, filtra más o acorta las fechas." },
      ],
    },
    {
      id: "pdf",
      heading: "Documentos PDF",
      blocks: [
        {
          type: "list",
          items: [
            "**Recibo de pago:** en el menú del pago, **Descargar recibo**.",
            "**Contrato de membresía:** en el menú de la membresía, **Descargar contrato**.",
            "**Contrato de trabajo e instructor:** en el menú de la persona en Personal o Instructores.",
            "**Comprobante de venta** y **orden de compra:** en sus pantallas.",
            "**Reporte de cierre de caja:** en el **Historial de cajas**.",
            "**Reportes del Dashboard** (**Exportar PDF**): ejecutivo mensual, auditoría interna y otros.",
          ],
        },
        {
          type: "p",
          text: "Los PDF usan los datos, logos y textos de [Configuración](/help/configuracion). Cada documento emitido queda guardado en **Configuración → Documentos emitidos**.",
        },
      ],
    },
    {
      id: "permisos",
      heading: "Quién puede descargar",
      blocks: [
        {
          type: "list",
          items: [
            "Cada exportación tiene su permiso: exportar socios, exportar pagos, y uno por cada reporte del Dashboard.",
            "Cada usuario solo descarga datos de sus sedes.",
            "Toda descarga queda anotada en el [Registro de actividad](/help/registro-de-actividad).",
          ],
        },
      ],
    },
  ],
};
