import type { HelpArticle } from "../lib/help.types";

export const faq: HelpArticle = {
  slug: "preguntas-frecuentes",
  title: "Preguntas frecuentes y glosario",
  summary: "Respuestas rápidas a las dudas más comunes y qué significa cada palabra del sistema.",
  category: "start",
  routes: [],
  keywords: ["pregunta", "duda", "glosario", "significado", "qué es", "ayuda", "faq", "palabras"],
  related: ["primeros-pasos", "membresias", "pagos", "caja"],
  sections: [
    {
      id: "frecuentes",
      heading: "Preguntas frecuentes",
      blocks: [
        {
          type: "qa",
          items: [
            { q: "Vendí una membresía y el socio no puede entrar. ¿Por qué?", a: "Seguro está **pendiente**: aún no registras su pago. Cóbrala en [Pagos](/help/pagos) y se activa." },
            { q: "¿Por qué no puedo cobrar en efectivo?", a: "Necesitas la **caja de hoy abierta** en esa sede. Si quedó abierta la de ayer, ciérrala primero. Mira [Caja](/help/caja)." },
            { q: "Me equivoqué en un cobro. ¿Cómo lo corrijo?", a: "Haz un **reembolso** del pago en [Pagos](/help/pagos) y vuelve a cobrar bien. No se anula desde Caja." },
            { q: "Un socio viaja un mes. ¿Pierde sus días?", a: "No. **Congela** su membresía y los días de pausa se suman al final. Mira [Membresías](/help/membresias)." },
            { q: "¿Puedo cobrar una parte hoy y el resto después?", a: "Sí. Registra lo que pagó y elige cuándo paga el resto. Luego agregas **abonos**." },
            { q: "No veo a un socio o un pago.", a: "Revisa la **sede elegida** arriba. Solo ves lo de la sede elegida y de tus sedes." },
            { q: "¿Qué pasa con mis datos si dejo de pagar la suscripción?", a: "Se guardan. Tienes unos días de gracia para seguir trabajando; después solo puedes consultar, sin registrar ni cobrar. Al renovar todo sigue igual." },
            { q: "¿Puedo saber quién hizo un cambio?", a: "Sí, en el [Registro de actividad](/help/registro-de-actividad), que guarda los últimos 3 meses." },
            { q: "Un trabajador renunció. ¿Qué hago?", a: "Desactiva su usuario en [Usuarios](/help/usuarios-y-roles). Su historial se conserva." },
          ],
        },
      ],
    },
    {
      id: "glosario",
      heading: "Glosario",
      blocks: [
        {
          type: "list",
          items: [
            "**Abono:** cada parte que paga un socio cuando no paga todo de una vez.",
            "**Caja:** el control del efectivo de una sede en un día. Se abre al empezar y se cierra contando el dinero.",
            "**Check-in:** registrar la entrada de un socio.",
            "**Clase suelta:** pagar una sola clase sin tener membresía.",
            "**Congelar:** pausar una membresía. Los días de pausa se devuelven al final.",
            "**Lead:** persona interesada que todavía no es socia.",
            "**Lista de espera:** cola de socios para una clase llena. Si alguien cancela, pasa el primero.",
            "**Membresía:** el plan que compró un socio, con fecha de inicio y de fin.",
            "**Pase de día:** entrada de un día para quien no es socio.",
            "**Pendiente:** creada pero aún sin pagar (membresía) o sin revisar (gasto).",
            "**Plan:** lo que vendes: precio, duración y lo que incluye.",
            "**Reembolso:** devolver el dinero de un pago.",
            "**Rol:** el conjunto de permisos de un usuario: qué puede ver y hacer.",
            "**Sede:** cada local de tu gimnasio.",
            "**Sesión:** una clase en una fecha y hora concretas.",
            "**Stock:** cuántas unidades de un producto hay en una sede.",
            "**Vencida (expirada):** membresía que pasó su fecha de fin.",
          ],
        },
      ],
    },
  ],
};
