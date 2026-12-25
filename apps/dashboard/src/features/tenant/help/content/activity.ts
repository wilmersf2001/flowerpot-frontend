import type { HelpArticle } from "../lib/help.types";

export const activity: HelpArticle = {
  slug: "registro-de-actividad",
  title: "Registro de actividad",
  summary: "Mira quién hizo qué y cuándo: quién anuló un pago, quién cambió un precio, quién entró al sistema.",
  category: "management",
  permissions: ["audit_log.view"],
  routes: ["/activity"],
  keywords: ["auditoría", "historial", "quién", "control", "seguimiento", "anuló", "cambió", "eliminó", "inicio de sesión", "descargas", "seguridad"],
  related: ["usuarios-y-roles", "caja", "pagos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Cada acción importante queda anotada: quién la hizo, cuándo, en qué sede y qué cambió exactamente (antes y después). Así resuelves dudas como «¿quién anuló este pago?» o «¿quién cambió el precio del plan?».",
        },
        {
          type: "list",
          items: [
            "Altas, cambios y eliminaciones en todos los módulos: socios, membresías, pagos, caja, planes, usuarios…",
            "Inicios y cierres de sesión, y los intentos fallidos de entrar.",
            "Cambios de rol, de permisos y de sedes de cada usuario.",
            "Archivos descargados (Excel, PDF).",
            "Lo que hace el sistema solo, como vencer membresías cada madrugada.",
          ],
        },
        { type: "p", text: "Las contraseñas y datos sensibles nunca se muestran." },
      ],
    },
    {
      id: "quien",
      heading: "Quién puede verlo",
      blocks: [
        { type: "p", text: "Por defecto solo el **dueño**. Puedes darle el permiso a otro rol en **Usuarios → Roles y permisos**. Quien no es dueño solo ve lo de sus sedes." },
      ],
    },
    {
      id: "usar",
      heading: "Buscar algo",
      blocks: [
        {
          type: "steps",
          items: [
            "Abre **Registro de actividad**.",
            "Filtra por usuario, sede, módulo, tipo de acción o fechas, o escribe en el buscador.",
            "Toca una fila para ver el detalle: qué campo cambió, de qué valor a qué valor, desde qué equipo y navegador.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Se guardan los **últimos 3 meses**. Lo más antiguo se borra solo cada madrugada para no llenar el sistema.",
        },
      ],
    },
  ],
};
