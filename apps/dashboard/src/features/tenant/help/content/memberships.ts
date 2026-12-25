import type { HelpArticle } from "../lib/help.types";

export const memberships: HelpArticle = {
  slug: "membresias",
  title: "Membresías",
  summary: "Vende un plan a un socio, renuévalo, congélalo, cámbiale de sede o cancélalo con devolución.",
  category: "daily",
  permissions: ["memberships.view"],
  routes: ["/memberships"],
  keywords: ["plan", "vender", "renovar", "congelar", "pausa", "reactivar", "cancelar", "baja", "vencer", "vencida", "pendiente", "contrato", "whatsapp", "seguimiento"],
  related: ["socios", "pagos", "caja"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Una membresía es el plan que compró un socio, con fecha de inicio y de fin. Mientras esté **activa**, el socio puede entrar. Aquí la vendes, la renuevas, la congelas o la cancelas.",
        },
        {
          type: "list",
          items: [
            "**Pendiente:** ya la creaste pero aún no se paga. El socio todavía no puede entrar.",
            "**Activa:** pagada (completa o con un primer abono) y dentro de sus fechas.",
            "**Congelada:** en pausa. Los días de pausa se le devuelven al final.",
            "**Expirada:** pasó su fecha de fin. El sistema las vence solo cada madrugada.",
            "**Cancelada:** se dio de baja. No se puede renovar ni reactivar.",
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
            "Crear, editar, renovar, cancelar y congelar tienen cada uno su permiso. Si no ves una acción, tu rol no la tiene.",
            "**Devolver dinero** al cancelar necesita además el permiso de devoluciones de pagos.",
          ],
        },
      ],
    },
    {
      id: "vender",
      heading: "Vender una membresía",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Membresías** toca **Nueva membresía**.",
            "Elige el **socio** y el **plan**.",
            "Elige la **fecha de inicio**. Puede ser de hasta 7 días atrás o hasta 30 días adelante. La fecha de fin se calcula sola con los días del plan.",
            "Si el plan es de **sedes específicas**, elige en qué sedes puede entrar (hasta el máximo del plan).",
            "Guarda. La membresía queda **pendiente**.",
            "Cóbrala en el momento: el sistema te ofrece registrar el pago. Con el primer pago o abono se **activa**. Mira [Pagos](/help/pagos).",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Si el plan cuesta S/ 0 (cortesía), la membresía nace **activa**: no hay nada que cobrar.",
        },
        {
          type: "p",
          text: "Desde el menú de la membresía puedes usar **Descargar contrato**, con los datos de tu empresa y las condiciones del plan.",
        },
      ],
    },
    {
      id: "renovar",
      heading: "Renovar",
      blocks: [
        {
          type: "steps",
          items: [
            "En la fila de la membresía elige **Renovar**.",
            "Por defecto es el mismo plan. Puedes cambiarlo.",
            "Confirma. La nueva empieza el día siguiente al fin de la actual, o hoy si ya venció. No tienes que calcular fechas.",
            "La renovación nace **pendiente**: cóbrala para activarla.",
          ],
        },
        {
          type: "qa",
          items: [
            {
              q: "¿Puedo renovar una membresía que aún no se paga?",
              a: "No. Primero cobra la actual. Verás «Esta membresía aún no se paga: cóbrala antes de renovarla.»",
            },
            {
              q: "¿Y si está congelada?",
              a: "Primero reactívala con **Reactivar** y luego renueva.",
            },
            {
              q: "¿Por qué no aparece «Renovar»?",
              a: "Porque esa membresía ya tiene una renovación creada, o está cancelada. Una cancelada no se renueva: crea una nueva.",
            },
          ],
        },
      ],
    },
    {
      id: "congelar",
      heading: "Congelar y reactivar",
      blocks: [
        {
          type: "p",
          text: "Congelar pausa la membresía cuando el socio no puede venir (viaje, salud, trabajo). Los días de pausa se suman al final: no pierde días.",
        },
        {
          type: "steps",
          items: [
            "En la fila de la membresía elige **Congelar**.",
            "Elige la **fecha de regreso** y el **motivo**.",
            "Antes de confirmar ves cuántos días son, cuántos le quedan y su nueva fecha de fin.",
            "Confirma. La membresía queda **congelada** y el socio no puede entrar hasta su regreso.",
          ],
        },
        {
          type: "list",
          items: [
            "Cada plan define cuántos días se puede congelar en total (en **Planes**, «Días máximos de congelamiento»). Si es 0, ese plan no permite congelar.",
            "Al llegar la fecha de regreso, la membresía se **reactiva sola** a primera hora.",
            "Si el socio vuelve antes, usa **Reactivar**: solo se le devuelven los días que de verdad estuvo en pausa.",
            "Si ya entró hoy, la pausa empieza mañana: el día de hoy ya lo usó.",
            "Sus reservas de clases dentro de la pausa se cancelan y el cupo pasa a la lista de espera.",
            "Si tenía una renovación en cola, también se corre los mismos días.",
          ],
        },
      ],
    },
    {
      id: "sedes",
      heading: "Cambiar sedes",
      blocks: [
        {
          type: "p",
          text: "Solo para planes de **sedes específicas**. En el menú elige **Cambiar sedes**, marca las sedes y guarda. Debes elegir al menos 1 y como máximo lo que permite el plan.",
        },
      ],
    },
    {
      id: "cancelar",
      heading: "Cancelar (dar de baja)",
      blocks: [
        {
          type: "steps",
          items: [
            "En la fila de la membresía elige **Cancelar**.",
            "Elige el motivo: muy caro, se muda, salud, horarios, insatisfacción u otro.",
            "Si corresponde, marca que **se le devuelve el dinero** y elige por dónde: efectivo, Yape, Plin, transferencia o POS.",
            "Confirma. Se cancela y, si marcaste devolución, el pago queda como **reembolsado** y la salida de dinero se registra en caja.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "Cancelar no se puede deshacer. Si el socio vuelve, véndele una membresía nueva.",
        },
        {
          type: "qa",
          items: [
            {
              q: "¿Qué pasa si devuelvo en efectivo y la caja no tiene suficiente?",
              a: "No se cancela nada. Primero asegúrate de tener la caja de hoy abierta y con el efectivo. Todo se hace completo o no se hace.",
            },
            {
              q: "¿Y si se pagó con tarjeta por Culqi?",
              a: "El dinero vuelve solo a la tarjeta del socio. No eliges canal.",
            },
            {
              q: "¿Y si no tengo permiso para devolver dinero?",
              a: "Puedes cancelar sin devolución, o pedirle la devolución a un encargado.",
            },
          ],
        },
      ],
    },
    {
      id: "por-vencer",
      heading: "Seguimiento: pestaña «Por vencer»",
      blocks: [
        {
          type: "p",
          text: "Aquí ves quién vence hoy, en 1 a 3 días, en 4 a 7 días, y quién ya venció sin renovar. Úsala para llamar o escribir a tiempo.",
        },
        {
          type: "steps",
          items: [
            "Abre la pestaña **Por vencer** y elige el grupo.",
            "Toca **Escribir por WhatsApp** para abrir el chat con un mensaje listo.",
            "Anota el resultado con **Registrar contacto**: «Dijeron que renuevan», «No renovarán» o «Toca volver a contactar» con la fecha.",
          ],
        },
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
              q: "…el socio ya tiene una membresía y le vendo otra?",
              a: "No se pueden cruzar. El sistema te dice hasta cuándo va la actual y desde qué día puede empezar la nueva. Mejor usa **Renovar**.",
            },
            {
              q: "…el socio está desactivado o eliminado?",
              a: "No puedes venderle. Actívalo o restáuralo en [Socios](/help/socios).",
            },
            {
              q: "…quiero eliminar a un socio con membresía?",
              a: "Primero cancela su membresía activa, congelada o pendiente.",
            },
            {
              q: "…una membresía venció ayer?",
              a: "Queda **expirada** y el socio ya no puede entrar. Renuévala y cóbrala.",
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
            { message: "El socio ya tiene la membresía \"…\" vigente hasta el …. La nueva debe empezar desde el ….", fix: "Cambia la fecha de inicio a la que te indica, o usa **Renovar**." },
            { message: "La fecha de inicio no puede ser de hace más de 7 días.", fix: "Elige una fecha más cercana. Para más atrás, habla con el dueño." },
            { message: "La fecha de inicio no puede ser de dentro de más de 30 días.", fix: "Créala más cerca de la fecha en que empieza." },
            { message: "El socio no existe, está inactivo o fue eliminado.", fix: "Actívalo o restáuralo en Socios." },
            { message: "Debes elegir entre 1 y … sede(s) para este plan.", fix: "Marca la cantidad de sedes que permite el plan." },
            { message: "Esta membresía aún no se paga: cóbrala antes de renovarla.", fix: "Registra su pago en Pagos y luego renueva." },
            { message: "Esta membresía está congelada: reactívala antes de renovarla.", fix: "Usa **Reactivar** y luego **Renovar**." },
            { message: "Esta membresía no permite congelamiento.", fix: "Su plan tiene 0 días de congelamiento." },
            { message: "Ya usó los … día(s) de congelamiento de esta membresía.", fix: "No le quedan días para pausar." },
            { message: "Son … días y solo quedan … disponibles. Puede regresar hasta el ….", fix: "Elige una fecha de regreso igual o anterior a la que te indica." },
            { message: "Esta membresía aún no empieza: no hay días que congelar.", fix: "Espera a que empiece o cambia su fecha de inicio." },
            { message: "El socio ya entró hoy y es su último día: no quedan días que congelar.", fix: "No hay nada que pausar. Renueva si va a seguir." },
            { message: "Solo se cancelan membresías activas, congeladas o pendientes.", fix: "Las expiradas o ya canceladas no necesitan cancelarse." },
            { message: "No tienes permiso para devolver dinero. Cancela sin devolución o pide a un encargado.", fix: "Desmarca la devolución o pide ayuda." },
          ],
        },
      ],
    },
  ],
};
