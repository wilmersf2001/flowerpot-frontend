import type { HelpArticle } from "../lib/help.types";

export const equipment: HelpArticle = {
  slug: "equipos",
  title: "Equipos y mantenimientos",
  summary: "Registra tus máquinas, programa su mantenimiento y lleva el costo de cada reparación.",
  category: "management",
  permissions: ["equipment.view"],
  routes: ["/equipment"],
  keywords: ["equipo", "máquina", "caminadora", "bicicleta", "pesas", "mantenimiento", "reparación", "preventivo", "correctivo", "dar de baja", "activo fijo"],
  related: ["caja", "gastos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Guarda la lista de tus máquinas (marca, modelo, serie, sede, costo de compra) y su estado: **operativo**, **en mantenimiento** o **dado de baja**. El estado cambia solo con los mantenimientos.",
        },
      ],
    },
    {
      id: "mantenimiento",
      heading: "Registrar un mantenimiento",
      blocks: [
        {
          type: "steps",
          items: [
            "En la pestaña **Mantenimientos** toca **Nuevo mantenimiento**.",
            "Elige el equipo, el proveedor y el tipo:",
            "**Preventivo:** lo programas con fecha. Queda **programado** y el equipo sigue operativo hasta que lo inicies.",
            "**Correctivo:** algo se malogró. Empieza **en progreso** y el equipo pasa a **en mantenimiento** de inmediato.",
            "Cuando llegue la fecha de un preventivo, usa **Iniciar**.",
            "Al terminar, usa **Completar** y registra el **costo final** y el método de pago. El equipo vuelve a operativo.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "Si pagas el mantenimiento en **efectivo**, al completarlo se descuenta de la caja abierta de esa sede: necesitas la caja abierta y con el dinero.",
        },
      ],
    },
    {
      id: "reglas",
      heading: "Reglas importantes",
      blocks: [
        {
          type: "list",
          items: [
            "Un equipo solo puede tener un mantenimiento abierto a la vez.",
            "Solo se edita un mantenimiento programado.",
            "Uno en progreso no se cancela: complétalo o edítalo para volver a programado.",
            "Si cancelas un mantenimiento ya pagado en efectivo, el dinero vuelve a la caja.",
            "Para **dar de baja** un equipo (retirarlo), primero completa o cancela sus mantenimientos abiertos.",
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
            { message: "Este equipo ya tiene un mantenimiento …, complétalo o cancélalo antes de crear otro.", fix: "Cierra el mantenimiento abierto primero." },
            { message: "La fecha programada es obligatoria para mantenimientos preventivos.", fix: "Pon la fecha." },
            { message: "No se pueden cancelar mantenimientos en progreso. Primero complétalo o edítalo para volver a programado.", fix: "Complétalo." },
            { message: "Solo se pueden completar mantenimientos en estado en_progreso.", fix: "Primero usa **Iniciar**." },
            { message: "No se puede dar de baja el equipo porque tiene mantenimientos programados o en curso. Completa o cancela los mantenimientos antes de continuar.", fix: "Cierra sus mantenimientos." },
            { message: "No hay una caja abierta. Abre la caja para registrar el pago del mantenimiento en efectivo.", fix: "Abre la caja o paga por un canal digital." },
          ],
        },
      ],
    },
  ],
};
