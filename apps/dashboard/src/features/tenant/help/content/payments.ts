import type { HelpArticle } from "../lib/help.types";

export const payments: HelpArticle = {
  slug: "pagos",
  title: "Pagos",
  summary: "Cobra membresías completas o en partes, sigue los saldos, cambia fechas acordadas y haz devoluciones.",
  category: "daily",
  permissions: ["payments.view"],
  routes: ["/payments"],
  keywords: ["cobrar", "abono", "parte", "saldo", "deuda", "debe", "reembolso", "devolución", "yape", "plin", "transferencia", "pos", "tarjeta", "culqi", "recibo", "fecha acordada", "excel"],
  related: ["membresias", "caja", "socios"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Aquí registras lo que pagan tus socios por sus membresías. Un socio puede pagar todo de una vez o en partes (abonos). El sistema te dice cuánto debe cada uno y cuándo quedó en pagar.",
        },
        {
          type: "list",
          items: [
            "**Completado:** pagó todo.",
            "**Pago parcial:** pagó una parte y debe el resto.",
            "**Pendiente:** registrado pero aún sin dinero.",
            "**Reembolsado:** se le devolvió el dinero.",
          ],
        },
      ],
    },
    {
      id: "quien",
      heading: "Quién puede usarlo",
      blocks: [
        {
          type: "list",
          items: [
            "**Ver pagos:** quien tenga el permiso de ver pagos.",
            "**Cobrar y agregar abonos:** permiso de registrar pagos.",
            "**Reembolsar y eliminar:** permiso de devoluciones. Normalmente solo el dueño o un encargado.",
            "**Descargar en Excel:** permiso de exportar pagos.",
          ],
        },
      ],
    },
    {
      id: "cobrar",
      heading: "Cobrar una membresía",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Pagos** toca **Registrar pago** (o cóbrala justo después de crear la membresía).",
            "Elige la **membresía**. El **monto** es el precio del plan: no se cambia.",
            "En **Monto pagado** pon lo que te dio el socio. Puede ser todo o una parte.",
            "Elige el **método de pago**: efectivo, transferencia, Yape, Plin o POS / tarjeta.",
            "Si no es efectivo, pon el **Nº de operación**. Es obligatorio para Yape, Plin, transferencia y POS.",
            "Si paga solo una parte, elige **¿Cuándo paga el resto?** (hoy, quincena, fin de mes…).",
            "Guarda. La membresía se activa y el socio ya puede entrar.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "Para cobrar en **efectivo** necesitas la **caja de hoy abierta** en esa sede. Lo digital (Yape, Plin, transferencia, POS) se cobra siempre, aunque no haya caja.",
        },
        {
          type: "p",
          text: "En el menú del pago está **Descargar recibo** para entregárselo al socio.",
        },
      ],
    },
    {
      id: "abonos",
      heading: "Abonos y saldos pendientes",
      blocks: [
        {
          type: "steps",
          items: [
            "Busca el pago con saldo y elige **Agregar abono** (o **Cobrar saldo** desde la lista **Por cobrar**).",
            "Pon el monto. No puede ser mayor a lo que falta.",
            "Elige el método y, si no es efectivo, el Nº de operación.",
            "Si todavía queda saldo, elige la nueva fecha en que paga el resto.",
            "Guarda. Cuando el saldo llega a cero, el pago pasa a **Completado**.",
          ],
        },
        {
          type: "p",
          text: "En **Fechas acordadas** ves quién paga hoy, quién está vencido, los próximos y los que no tienen fecha. Desde ahí puedes **Recordar por WhatsApp** o **Cambiar fecha** (hasta un año adelante).",
        },
      ],
    },
    {
      id: "devolver",
      heading: "Devolver dinero (reembolso)",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú del pago elige **Reembolsar**.",
            "Elige **¿Por dónde devuelves el dinero?**: efectivo, Yape, Plin, transferencia o POS.",
            "Agrega una nota si quieres y confirma.",
            "El pago queda **reembolsado**, la membresía se cancela y la salida se registra en caja por ese canal.",
          ],
        },
        {
          type: "list",
          items: [
            "Se puede reembolsar un pago completado o con abonos manuales.",
            "Un pago solo se reembolsa una vez.",
            "Si devuelves en efectivo, la caja de hoy debe estar abierta y tener ese dinero.",
            "Si quieres dar de baja al socio y devolver en un solo paso, usa **Cancelar** en [Membresías](/help/membresias).",
          ],
        },
      ],
    },
    {
      id: "culqi",
      heading: "Pagos con Culqi",
      blocks: [
        {
          type: "p",
          text: "Culqi es una pasarela para cobrar con tarjeta o Yape en línea. La activamos nosotros para tu gimnasio. Esos pagos aparecen como **Tarjeta (Culqi)** o **Yape (Culqi)**.",
        },
        {
          type: "list",
          items: [
            "Al reembolsar un pago de Culqi, el dinero **vuelve solo a la tarjeta**. No eliges canal.",
            "Si Culqi rechaza un cobro, el pago queda como fallido y no se le pueden agregar abonos.",
          ],
        },
      ],
    },
    {
      id: "eliminar",
      heading: "Eliminar un pago",
      blocks: [
        {
          type: "p",
          text: "Solo se eliminan pagos **pendientes** (sin dinero recibido). Si ya entró dinero, no se elimina: se **reembolsa**, así la caja queda cuadrada.",
        },
      ],
    },
    {
      id: "excel",
      heading: "Descargar pagos en Excel",
      blocks: [
        {
          type: "steps",
          items: [
            "Toca **Exportar**.",
            "Elige las fechas (por defecto, desde el inicio del mes hasta hoy) y si quieres la sede elegida o todas tus sedes.",
            "Se descarga un Excel con tres hojas: **Pagos**, **Abonos** y **Devoluciones**.",
          ],
        },
        { type: "p", text: "Máximo 20 000 filas. Si te pasas, acorta las fechas." },
      ],
    },
    {
      id: "casos",
      heading: "¿Qué pasa si…?",
      blocks: [
        {
          type: "qa",
          items: [
            {
              q: "…el socio paga en efectivo y no hay caja abierta?",
              a: "No te deja cobrar en efectivo. Abre la caja en [Caja](/help/caja) o cobra por un canal digital.",
            },
            {
              q: "…quedó abierta la caja de ayer?",
              a: "No te deja cobrar en efectivo hasta que la cierres y abras la de hoy. Así no se mezclan los días.",
            },
            {
              q: "…intento registrar otro pago para la misma membresía?",
              a: "No se puede: cada membresía tiene un solo pago. Si debe, usa **Agregar abono**.",
            },
            {
              q: "…me equivoqué de monto en un pago ya cobrado?",
              a: "Reembolsa ese pago y regístralo de nuevo con el monto correcto.",
            },
            {
              q: "…pongo una fecha de pago de mañana?",
              a: "No se acepta: la fecha de pago no puede ser futura.",
            },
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
            { message: "No hay ninguna caja abierta para esta sede. Abre una caja primero.", fix: "Abre la caja de la sede en **Caja**, o cobra por un canal digital." },
            { message: "La caja del … sigue abierta. Ciérrala y abre la de hoy para cobrar en efectivo.", fix: "Cierra la caja anterior y abre la de hoy." },
            { message: "Ingresa el número de operación para pagos con Yape, Plin, transferencia o POS.", fix: "Copia el número de la operación del celular o del voucher." },
            { message: "El abono supera el monto pendiente. Máximo permitido: S/ ….", fix: "Pon como máximo lo que falta." },
            { message: "No se pueden agregar abonos a un pago ya completado.", fix: "Ese pago ya está pagado completo." },
            { message: "Esta membresía ya tiene un pago registrado.", fix: "Usa **Agregar abono** sobre el pago existente." },
            { message: "La fecha de pago no puede ser futura.", fix: "Usa la fecha de hoy o una anterior." },
            { message: "Este pago ya fue reembolsado anteriormente.", fix: "No hay nada más que devolver." },
            { message: "Solo se pueden reembolsar pagos completados o abonos parciales manuales.", fix: "Un pago pendiente se elimina, no se reembolsa." },
            { message: "Indica por dónde devuelves el dinero (efectivo, Yape, Plin, transferencia o POS).", fix: "Elige el canal de la devolución." },
            { message: "Saldo insuficiente en caja. Disponible: S/ …, monto solicitado: S/ ….", fix: "No hay ese efectivo en caja. Devuelve por otro canal o completa la caja." },
            { message: "Solo se pueden eliminar pagos en estado pendiente.", fix: "Si ya entró dinero, usa **Reembolsar**." },
            { message: "Culqi no está habilitado para este gimnasio.", fix: "Escríbenos para activarlo." },
          ],
        },
      ],
    },
  ],
};
