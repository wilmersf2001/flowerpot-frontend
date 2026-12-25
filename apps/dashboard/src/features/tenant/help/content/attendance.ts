import type { HelpArticle } from "../lib/help.types";

export const attendance: HelpArticle = {
  slug: "asistencia-y-check-in",
  title: "Asistencia y Check-in",
  summary: "Controla quién entra: con el QR del socio, a mano o con el lector de huella o rostro.",
  category: "daily",
  permissions: ["checkin.view", "attendance.view"],
  routes: ["/check-in", "/attendance"],
  keywords: ["entrada", "ingreso", "qr", "escanear", "cámara", "celular", "huella", "rostro", "zkteco", "lector", "asistencia", "puerta", "acceso", "calendario", "hora pico"],
  related: ["socios", "membresias", "visitas", "pagos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "**Check-in** es la puerta: revisa si el socio puede pasar y registra su entrada. **Asistencia** es el historial: quién entró, cuándo, y cuántas personas vienen por día y por hora.",
        },
        {
          type: "p",
          text: "Las tres formas de entrar (QR, a mano y lector) siguen las mismas reglas. Para pasar, el socio debe:",
        },
        {
          type: "list",
          items: [
            "Estar **activo**.",
            "Tener una membresía **pagada y vigente** ese día (ya empezó, no venció y no está congelada).",
            "Tener acceso a **esta sede** según su plan.",
            "No haber entrado ya **hoy**: se registra una sola asistencia por día.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Si el socio **debe dinero**, puede pasar igual, pero verás el aviso «Tiene un pago pendiente» para que se lo recuerdes.",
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
            "**Check-in con QR:** quien tenga el permiso de escanear.",
            "**Registrar asistencia a mano:** permiso de check-in manual.",
            "**Ver el historial:** permiso de ver asistencia. **Eliminar una asistencia:** su propio permiso.",
            "Cada usuario solo registra y ve entradas de sus sedes.",
          ],
        },
      ],
    },
    {
      id: "qr",
      heading: "Entrada con el QR del socio",
      blocks: [
        {
          type: "steps",
          items: [
            "Abre **Check-in** desde un **celular o tablet** (en computadora no se escanea).",
            "Revisa arriba que esté elegida la sede correcta.",
            "Toca **Activar cámara** y dale permiso al navegador.",
            "Apunta al QR del socio. La entrada se registra sola.",
            "Mira el resultado: **Puede pasar** (verde), **Ya entró hoy** (amarillo) o **No puede pasar** (rojo, con el motivo).",
          ],
        },
        {
          type: "p",
          text: "Debajo queda la lista de las últimas entradas escaneadas. El QR de cada socio está en **Socios → Ver QR**.",
        },
      ],
    },
    {
      id: "manual",
      heading: "Registrar una asistencia a mano",
      blocks: [
        {
          type: "p",
          text: "Úsalo si el socio olvidó su QR o no tienes el celular a mano.",
        },
        {
          type: "steps",
          items: [
            "En **Asistencia** toca **Registrar asistencia**.",
            "Busca y elige al **socio**. Agrega una nota si quieres.",
            "Guarda. Se revisan las mismas reglas que con el QR; si no puede pasar, verás el motivo.",
          ],
        },
      ],
    },
    {
      id: "lector",
      heading: "Lector de huella o rostro",
      blocks: [
        {
          type: "p",
          text: "Si tu plan lo incluye y tienes un lector ZKTeco en la puerta, el socio marca y el sistema decide solo si pasa. En **Check-in** verás el panel **Lector biométrico** con las entradas de hoy, las que ya habían entrado y las rechazadas.",
        },
        {
          type: "p",
          text: "Las marcaciones que **requieren atención de recepción** (por ejemplo, alguien rechazado) aparecen resaltadas. Atiéndelas y márcalas como atendidas.",
        },
      ],
    },
    {
      id: "historial",
      heading: "Ver el historial y el calendario",
      blocks: [
        {
          type: "list",
          items: [
            "En **Asistencia** ves el calendario del mes con **asistencias del mes**, **socios distintos**, **promedio por día** y **hora pico**.",
            "Toca un día para ver quién entró y la gráfica de **asistencias por hora**.",
            "Si registraste una entrada por error, elimínala desde su menú con **Eliminar**.",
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
              q: "…el socio pagó pero su membresía empieza la próxima semana?",
              a: "No pasa todavía. El sistema le dice desde qué fecha puede entrar.",
            },
            {
              q: "…su membresía está creada pero no la ha pagado?",
              a: "No pasa. Cobra la membresía en [Pagos](/help/pagos) y vuelve a escanear.",
            },
            {
              q: "…su membresía está congelada?",
              a: "No pasa. Si ya volvió, usa **Reactivar** en [Membresías](/help/membresias).",
            },
            {
              q: "…escaneo dos veces al mismo socio?",
              a: "Sale «Ya entró hoy». Puede pasar, pero no se cuenta otra asistencia.",
            },
            {
              q: "…viene alguien que no es socio?",
              a: "Cóbrale un pase de día en [Visitas](/help/visitas).",
            },
            {
              q: "…la cámara no abre?",
              a: "Revisa que el navegador tenga permiso de cámara. Si dice que necesita conexión segura, abre el panel con su dirección https.",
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
            { message: "¡Bienvenido, …!", fix: "Todo bien: puede pasar." },
            { message: "… ya registró entrada hoy.", fix: "Puede pasar. No se suma otra asistencia." },
            { message: "QR no reconocido.", fix: "El código no es de un socio de tu gimnasio, o el socio fue eliminado." },
            { message: "El socio … está inactivo.", fix: "Actívalo en **Socios** si corresponde." },
            { message: "La membresía de … venció el ….", fix: "Renueva y cobra su membresía." },
            { message: "La membresía de … empieza el ….", fix: "Todavía no le toca. Puede entrar desde esa fecha." },
            { message: "La membresía \"…\" de … está pendiente: aún no registra ningún pago.", fix: "Cobra la membresía en **Pagos**." },
            { message: "La membresía de … está congelada hasta el ….", fix: "Si ya regresó, reactívala en **Membresías**." },
            { message: "La membresía \"…\" de … no incluye esta sede.", fix: "Su plan no da acceso aquí. Revisa sus sedes con **Cambiar sedes**." },
            { message: "El socio … no tiene membresía vigente.", fix: "Véndele una membresía o cóbrale un pase de día." },
            { message: "Permiso de cámara denegado. Actívalo en los ajustes del navegador y vuelve a intentar.", fix: "Da permiso de cámara al navegador." },
          ],
        },
      ],
    },
  ],
};
