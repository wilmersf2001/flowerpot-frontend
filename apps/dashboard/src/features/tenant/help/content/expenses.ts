import type { HelpArticle } from "../lib/help.types";

export const expenses: HelpArticle = {
  slug: "gastos",
  title: "Gastos",
  summary: "Registra los gastos del gimnasio, apruébalos o recházalos, y mira en qué se va el dinero.",
  category: "management",
  permissions: ["expenses.view"],
  routes: ["/expenses"],
  keywords: ["gasto", "egreso", "compra", "factura", "boleta", "aprobar", "rechazar", "anular", "categoría", "luz", "agua", "limpieza", "alquiler"],
  related: ["caja", "inventario"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Aquí anotas todo lo que sale del gimnasio: limpieza, luz, reparaciones, compras. Cada gasto pasa por una revisión: alguien lo registra y un encargado lo **aprueba** o **rechaza**.",
        },
        {
          type: "list",
          items: [
            "**Pendiente:** registrado, esperando revisión. Todavía no descuenta de caja.",
            "**Aprobado:** confirmado. Si fue en efectivo, ya salió de la caja.",
            "**Rechazado:** no se aceptó.",
            "**Anulado:** se aprobó pero luego se deshizo. Si salió de caja, el dinero vuelve.",
          ],
        },
      ],
    },
    {
      id: "quien",
      heading: "Quién puede usarlo",
      blocks: [
        { type: "p", text: "Registrar, aprobar, anular y administrar categorías tienen cada uno su permiso. Lo normal: recepción registra y el dueño o administrador aprueba." },
      ],
    },
    {
      id: "registrar",
      heading: "Registrar un gasto",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Gastos** toca **Registrar gasto**.",
            "Elige la **categoría**, escribe la **descripción** y el **monto**.",
            "Elige la **fecha del gasto** (no puede ser futura) y el **método de pago**.",
            "Si tienes factura o boleta, pon el **Nº de comprobante**.",
            "Guarda. Queda **pendiente** hasta que alguien lo revise.",
          ],
        },
        { type: "p", text: "Un gasto pendiente se puede editar. Ya aprobado o rechazado, no." },
      ],
    },
    {
      id: "aprobar",
      heading: "Aprobar o rechazar",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú del gasto pendiente elige **Aprobar** o **Rechazar**.",
            "Al rechazar, escribe el motivo (obligatorio).",
            "Confirma.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "Si el gasto es en **efectivo**, para aprobarlo necesitas la caja de esa sede **abierta y con el dinero**. Al aprobar se descuenta solo de la caja. Si es digital, no toca la caja.",
        },
        {
          type: "p",
          text: "Mientras un gasto en efectivo siga pendiente, el cierre de caja te avisa: si el dinero ya salió del cajón, verías un faltante.",
        },
      ],
    },
    {
      id: "anular",
      heading: "Anular o eliminar",
      blocks: [
        {
          type: "list",
          items: [
            "**Anular** un gasto aprobado: escribe el motivo (mínimo 5 letras). Si salió de caja, el dinero vuelve. Si esa caja ya cerró, la corrección entra en la caja de hoy.",
            "**Eliminar** solo se puede con gastos pendientes o rechazados. Uno aprobado primero se anula.",
            "Un gasto rechazado no se anula: ya no afectó nada.",
          ],
        },
      ],
    },
    {
      id: "categorias",
      heading: "Categorías de gasto",
      blocks: [
        {
          type: "p",
          text: "Crea tus categorías (Limpieza, Servicios, Mantenimiento…) para ver en qué gastas más. Puedes desactivar una categoría para que no se use más. No se puede eliminar una categoría que ya tiene gastos.",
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
            { message: "No hay ninguna caja abierta para esta sede. Abre una caja primero.", fix: "Abre la caja antes de aprobar un gasto en efectivo." },
            { message: "Saldo insuficiente en caja. Disponible: S/ …, monto solicitado: S/ ….", fix: "No hay ese efectivo en caja." },
            { message: "La fecha del gasto no puede ser futura.", fix: "Usa hoy o una fecha anterior." },
            { message: "El motivo de rechazo es obligatorio.", fix: "Explica por qué lo rechazas." },
            { message: "No se puede eliminar un gasto aprobado. Anúlalo primero.", fix: "Usa **Anular**." },
            { message: "No se puede anular un gasto rechazado.", fix: "No hace falta: no afectó la caja." },
            { message: "Este gasto ya fue anulado anteriormente.", fix: "No hay nada más que hacer." },
            { message: "La categoría no existe o está desactivada.", fix: "Elige otra o actívala." },
            { message: "No se puede eliminar una categoría que tiene gastos registrados.", fix: "Desactívala en lugar de eliminarla." },
          ],
        },
      ],
    },
  ],
};
