import type { HelpArticle } from "../lib/help.types";

export const yourPlan: HelpArticle = {
  slug: "tu-plan",
  title: "Tu plan",
  summary: "Qué incluye tu plan, cuántas sedes y socios llevas usados, y cómo pasar a otro plan.",
  category: "start",
  routes: [],
  keywords: ["suscripción", "plan", "límite", "sedes", "socios", "precio", "mejorar", "subir", "upgrade", "prueba", "básico", "pro", "enterprise"],
  related: ["primeros-pasos", "socios"],
  sections: [
    {
      id: "limites",
      heading: "Qué cuenta para el límite",
      blocks: [
        {
          type: "list",
          items: [
            "**Socios:** cuentan todos los que no eliminaste, activos o inactivos. Un socio eliminado ya no cuenta.",
            "**Sedes:** cuentan todas las que no eliminaste, activas o desactivadas.",
            "Si tu plan dice «Sin límite», puedes crear todos los que quieras.",
          ],
        },
        {
          type: "qa",
          items: [
            {
              q: "¿Qué pasa si llego al máximo de socios?",
              a: "No podrás crear ni restaurar socios. Verás el mensaje «Tu plan Básico permite hasta 200 socio(s).» (con el nombre y el número de tu plan). Puedes eliminar socios que ya no vienen o pasar a un plan más grande.",
            },
            {
              q: "¿Qué pasa si llego al máximo de sedes?",
              a: "No podrás crear ni restaurar sedes. Verás «Tu plan … permite hasta N sede(s).».",
            },
            {
              q: "¿Se borran mis datos si llego al límite?",
              a: "No. Todo lo que ya registraste sigue igual. Solo se frena crear nuevos.",
            },
            {
              q: "¿Qué pasa cuando termina mi prueba gratis o mi mes?",
              a: "Verás un aviso unos días antes. Si no se renueva, tienes unos días de gracia para seguir trabajando con normalidad. Después el panel queda en **solo lectura**: puedes consultar tus datos, pero no registrar ni cobrar. Al renovar todo vuelve a funcionar.",
            },
          ],
        },
      ],
    },
    {
      id: "funciones",
      heading: "Qué trae cada función",
      blocks: [
        {
          type: "list",
          items: [
            "**Entrada por código QR:** cada socio tiene su QR y lo escaneas en **Check-in**.",
            "**Entrada con lector de huella o rostro (ZKTeco):** conectas un lector en la puerta. Solo en los planes que la incluyen.",
            "**Varias sedes:** manejas más de un local, cada uno con su caja y su equipo.",
            "**Reportes y Excel:** descargas tus socios, pagos y reportes en Excel.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Lo que aparece como **Próximamente** todavía no está disponible. Te avisaremos cuando lo esté.",
        },
      ],
    },
    {
      id: "cambiar",
      heading: "Cómo pasar a otro plan",
      blocks: [
        {
          type: "steps",
          items: [
            "Mira arriba qué plan te conviene: sedes, socios y funciones.",
            "Escríbenos a soporte con el nombre de tu gimnasio y el plan que quieres.",
            "Te confirmamos el precio y el cambio. Los nuevos límites se aplican apenas se activa.",
          ],
        },
        {
          type: "p",
          text: "Solo el dueño del gimnasio ve los datos del plan contratado. El resto del equipo ve qué incluye cada plan.",
        },
      ],
    },
  ],
};
