import type { HelpArticle } from "../lib/help.types";

export const visits: HelpArticle = {
  slug: "visitas",
  title: "Visitas",
  summary: "Cobra pases de día a quienes no son socios, devuélvelos y descubre a quién ofrecerle una membresía.",
  category: "daily",
  permissions: ["visits.view"],
  routes: ["/visits"],
  keywords: ["pase", "pase de día", "pase diario", "visitante", "no socio", "entrada", "clase suelta", "devolver", "reporte", "convertir"],
  related: ["leads", "caja", "clases", "asistencia-y-check-in"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Aquí cobras la entrada de quien **no es socio**: el **pase de día**. También ves las **clases sueltas** que pagaron visitantes. Cada visita queda en el **Libro de visitas**, y el **Reporte de visitantes** te dice quién viene seguido para ofrecerle una membresía.",
        },
        {
          type: "p",
          text: "Cada visitante queda guardado como **lead** (prospecto) sin que tengas que hacer nada. Así no se pierde su contacto. Mira [Leads](/help/leads).",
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
            "**Ver visitas:** permiso de ver visitas.",
            "**Cobrar y devolver un pase:** permiso de registrar movimientos de caja.",
            "**Cobrar sin datos de la persona:** permiso especial de cobros anónimos.",
          ],
        },
      ],
    },
    {
      id: "precio",
      heading: "Antes de empezar: el precio del pase",
      blocks: [
        {
          type: "p",
          text: "Cada sede tiene su propio precio. Ponlo en **Sedes → Editar → Precio del pase diario**. Si la sede no tiene precio, no se puede cobrar pases ahí.",
        },
      ],
    },
    {
      id: "cobrar",
      heading: "Cobrar un pase de día",
      blocks: [
        {
          type: "steps",
          items: [
            "Revisa arriba que esté elegida la sede correcta.",
            "En **Visitas** toca **Cobrar pase de día**.",
            "Escribe **Nombre** y **Teléfono** de la persona (obligatorios). Si quieres, agrega DNI y fecha de nacimiento.",
            "Indica si **acepta ser contactado** para ofrecerle promociones.",
            "Elige el **método de pago**. Si es digital, puedes poner el Nº de operación.",
            "Confirma. El dinero entra a la caja y la visita queda registrada.",
          ],
        },
        {
          type: "list",
          items: [
            "Si el teléfono o el DNI ya existen, el sistema te muestra a esa persona para que confirmes si es la misma. Si no, toca **Es otra persona**.",
            "Si la persona ya pagó un pase hoy en esta sede, te pregunta si es un **segundo ingreso**. Así no cobras dos veces por un doble clic.",
            "Si no quiere dar sus datos y tienes el permiso, marca **No quiso dar datos** y escribe el motivo.",
            "En **efectivo** necesitas la caja de hoy abierta. Lo digital se cobra siempre.",
          ],
        },
      ],
    },
    {
      id: "devolver",
      heading: "Devolver un pase",
      blocks: [
        {
          type: "steps",
          items: [
            "En el **Libro de visitas**, abre el menú de la visita y elige **Devolver**.",
            "Escribe el motivo y confirma.",
            "El dinero sale por el mismo método con el que se pagó y la visita queda **Devuelta**.",
          ],
        },
        {
          type: "p",
          text: "Una **clase suelta** no se devuelve aquí: se devuelve cancelando su inscripción en [Clases](/help/clases).",
        },
      ],
    },
    {
      id: "reporte",
      heading: "Reporte de visitantes",
      blocks: [
        {
          type: "steps",
          items: [
            "Abre la pestaña **Reporte de visitantes**.",
            "Elige las fechas, el tipo (pase, clases o ambos) y el mínimo de visitas.",
            "Verás a las personas ordenadas de más a menos visitas, con su primera y última visita.",
            "Contáctalas por **WhatsApp** o **Llamar** (solo si aceptaron ser contactadas), o usa **Convertir en socio**.",
          ],
        },
        { type: "p", text: "Las visitas devueltas no cuentan en el reporte." },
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
              q: "…la persona ya es socia con membresía vigente?",
              a: "No se le cobra pase: el sistema te avisa y debes registrar su entrada en [Check-in](/help/asistencia-y-check-in).",
            },
            {
              q: "…es socia pero su membresía está congelada?",
              a: "No se le cobra como visitante. Reactiva su membresía para que entre.",
            },
            {
              q: "…es un ex socio sin membresía?",
              a: "Sí puede pagar un pase de día. La visita queda en su historial.",
            },
            {
              q: "…cobré el pase de ayer y quiero devolverlo hoy?",
              a: "Se puede. Como la caja de ayer ya cerró, la devolución sale de la caja de hoy.",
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
            { message: "Esta sede no tiene un precio de pase de día configurado.", fix: "Pon el precio en **Sedes → Editar**." },
            { message: "El nombre y el teléfono del visitante son obligatorios.", fix: "Completa ambos datos." },
            { message: "No hay una caja abierta en esta sede.", fix: "Abre la caja o cobra por un canal digital." },
            { message: "Ya hay personas registradas con ese teléfono. Confirma si es la misma persona o registra una nueva.", fix: "Elige a la persona de la lista o toca **Es otra persona**." },
            { message: "… ya pagó un pase de día hoy en esta sede. Confirma si es un segundo ingreso.", fix: "Toca **Sí, es un segundo ingreso** solo si de verdad vuelve a pagar." },
            { message: "… tiene una membresía vigente hasta el …. Usa el check-in o la inscripción con membresía; no se cobra como visitante.", fix: "Regístralo en **Check-in**." },
            { message: "… tiene su membresía congelada. Reactívala para que pueda entrar; no se cobra como visitante.", fix: "Reactiva su membresía en **Membresías**." },
            { message: "… está inactivo y no puede registrar visitas.", fix: "Actívalo en **Socios** si corresponde." },
            { message: "No tienes permiso para registrar cobros anónimos.", fix: "Pide los datos de la persona." },
            { message: "Esta visita ya fue devuelta.", fix: "No hay nada más que devolver." },
            { message: "Una clase suelta se devuelve cancelando su inscripción.", fix: "Ve a **Clases → Sesiones** y cancela la inscripción." },
          ],
        },
      ],
    },
  ],
};
