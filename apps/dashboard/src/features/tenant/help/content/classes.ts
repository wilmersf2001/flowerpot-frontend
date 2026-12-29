import type { HelpArticle } from "../lib/help.types";

export const classes: HelpArticle = {
  slug: "clases",
  title: "Clases",
  summary: "Arma tu catálogo de clases, sus horarios semanales, inscribe socios y visitantes y toma asistencia.",
  category: "daily",
  permissions: ["classes.view", "classes.view_attendance"],
  routes: ["/classes"],
  keywords: ["clase", "horario", "sesión", "inscribir", "inscripción", "cupo", "lista de espera", "clase suelta", "asistencia", "falta", "instructor", "spinning", "yoga", "baile", "cancelar clase"],
  related: ["membresias", "visitas", "caja"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Organiza las clases grupales en tres partes, cada una en su pestaña:",
        },
        {
          type: "list",
          items: [
            "**Clases:** el catálogo. Qué clases das (Spinning, Yoga…), su duración, su cupo y, si quieres, su precio de clase suelta. Todavía sin día ni hora.",
            "**Horarios:** cuándo se repite cada clase cada semana: día, hora, sede e instructor.",
            "**Sesiones:** cada clase concreta en una fecha (por ejemplo, Spinning del lunes 6 a las 7:00). Aquí inscribes y tomas asistencia.",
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
            "Crear y editar clases y horarios, inscribir, y marcar asistencia tienen cada uno su permiso.",
            "Cobrar una clase suelta mueve dinero de caja: en efectivo necesitas la caja de hoy abierta.",
          ],
        },
      ],
    },
    {
      id: "armar",
      heading: "Armar tus clases y horarios",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Clases → Clases** toca **Nueva clase**. Pon nombre, especialidad, duración, **cupo máximo** y descripción.",
            "Si aceptas visitantes que pagan solo esa clase, pon el **Precio de clase suelta**. Vacío = la clase es solo para socios.",
            "En **Horarios** toca **Nuevo horario**. Elige la clase, la sede, el instructor, el día y las horas de inicio y fin.",
            "Si ese horario tiene otro cupo, ponlo; si no, usa el de la clase.",
            "Guarda. Las **sesiones** de las próximas 4 semanas se crean en ese momento: ya puedes inscribir.",
          ],
        },
        {
          type: "p",
          text: "Cada semana el sistema suma sola la semana siguiente, así siempre tienes 4 semanas listas. Si activas o restauras un horario, también se crean sus sesiones al instante.",
        },
        {
          type: "p",
          text: "Puedes **desactivar** un horario para pausarlo o **eliminarlo**. Las sesiones ya creadas no cambian: si una no se dictará, cancélala con **Editar sesión**.",
        },
      ],
    },
    {
      id: "inscribir",
      heading: "Inscribir a un socio",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Sesiones** busca la clase y abre **Inscritos**.",
            "Toca **Inscribir** y elige **Socio**.",
            "Busca al socio y confirma.",
            "Si hay cupo queda inscrito. Si está llena, queda en **lista de espera**.",
          ],
        },
        {
          type: "list",
          items: [
            "El socio necesita una membresía **pagada y vigente el día de la clase** (no hoy), con acceso a la sede de la clase.",
            "Si alguien cancela, el primero de la lista de espera pasa solo a inscrito.",
            "Si al pasar de la espera ya no cumple (membresía vencida o socio inactivo), se le saca de la lista y pasa el siguiente.",
          ],
        },
      ],
    },
    {
      id: "suelta",
      heading: "Clase suelta (visitante o socio sin membresía)",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Inscritos** toca **Inscribir** y elige **Visitante (clase suelta)**.",
            "Escribe nombre y teléfono, o busca a un socio sin membresía vigente.",
            "Elige el **método de pago**. El precio es el de la clase.",
            "Toca **Cobrar e inscribir**. El dinero entra a caja y la visita queda en [Visitas](/help/visitas).",
          ],
        },
        {
          type: "list",
          items: [
            "Solo se puede si la clase tiene **precio de clase suelta**.",
            "Solo si hay **cupo**: no se cobra a alguien para dejarlo en espera.",
            "Un socio con membresía vigente ese día no paga clase suelta: inscríbelo como socio.",
          ],
        },
      ],
    },
    {
      id: "asistencia",
      heading: "Tomar asistencia y cancelar",
      blocks: [
        {
          type: "list",
          items: [
            "Cuando la clase empiece, en **Inscritos** usa **Marcar asistencia** o **Marcar falta** con cada inscrito.",
            "No se marca asistencia de una clase que aún no empieza, ni de alguien en espera o cancelado.",
            "Para sacar a alguien, usa **Cancelar inscripción**. Si era clase suelta, se le devuelve el dinero de caja por el mismo método.",
            "Para cancelar la clase de un día o cambiar su instructor, usa **Editar sesión**. Al cancelarla, todos los inscritos y la espera se anulan.",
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
              q: "…el socio congela su membresía y tenía clases reservadas?",
              a: "Sus reservas dentro de la pausa se cancelan solas y el cupo pasa al primero de la espera.",
            },
            {
              q: "…su membresía vence antes del día de la clase?",
              a: "No se puede inscribir. Renueva su membresía primero.",
            },
            {
              q: "…la clase ya terminó?",
              a: "Ya no admite inscripciones. Solo puedes marcar asistencia o falta.",
            },
            {
              q: "…no veo la clase en Sesiones?",
              a: "Revisa los filtros de fecha y sede, y que el horario esté activo. Solo se ven las próximas 4 semanas.",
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
            { message: "… no tiene una membresía vigente para la fecha de la clase.", fix: "Véndele una membresía o inscríbelo como clase suelta." },
            { message: "La membresía de … vence el …, antes de la clase.", fix: "Renueva su membresía primero." },
            { message: "La membresía de … no incluye la sede de esta clase.", fix: "Revisa sus sedes con **Cambiar sedes**." },
            { message: "La clase está llena: quedó en lista de espera.", fix: "Si se libera un cupo, pasa solo a inscrito." },
            { message: "La clase está llena: no se puede cobrar una clase suelta en lista de espera.", fix: "No hay cupo para visitantes." },
            { message: "Esta clase no admite clase suelta (no tiene precio definido).", fix: "Pon el precio de clase suelta en **Clases → Editar**." },
            { message: "Un visitante sin membresía solo puede entrar como clase suelta.", fix: "Elige **Visitante (clase suelta)**." },
            { message: "… ya está en la lista de espera.", fix: "Ya está anotado." },
            { message: "La clase ya terminó; no admite inscripciones.", fix: "Inscríbelo en otra sesión." },
            { message: "La clase fue cancelada.", fix: "Elige otra sesión." },
            { message: "No se puede registrar asistencia de una clase futura.", fix: "Espera a que empiece la clase." },
            { message: "No hay una caja abierta en la sede de la clase.", fix: "Abre la caja o cobra por un canal digital." },
            { message: "La hora de fin debe ser posterior a la hora de inicio.", fix: "Revisa las horas del horario." },
          ],
        },
      ],
    },
  ],
};
