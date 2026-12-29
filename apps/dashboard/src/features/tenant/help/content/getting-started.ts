import type { HelpArticle } from "../lib/help.types";

export const gettingStarted: HelpArticle = {
  slug: "primeros-pasos",
  title: "Primeros pasos",
  summary: "Deja tu gimnasio listo en el orden correcto: empresa, sedes, planes, equipo y caja.",
  category: "start",
  routes: [],
  keywords: ["empezar", "inicio", "configurar", "comenzar", "orden", "nuevo", "arrancar", "login", "ingresar", "contraseña"],
  related: ["tu-plan", "socios", "membresias", "caja"],
  sections: [
    {
      id: "ingresar",
      heading: "Cómo ingresas al panel",
      blocks: [
        {
          type: "p",
          text: "Tu gimnasio tiene su propia dirección web. Entra con el correo y la contraseña de tu usuario. Si te equivocas, el sistema te avisa y no te deja pasar.",
        },
        {
          type: "qa",
          items: [
            {
              q: "¿Qué pasa si mi usuario está desactivado?",
              a: "No podrás entrar. Pídele al dueño del gimnasio o a un encargado que lo active en **Usuarios**.",
            },
            {
              q: "¿Qué pasa si se venció la suscripción del gimnasio?",
              a: "Hay unos días de gracia para seguir trabajando con normalidad. Después el panel queda en **solo lectura**: se consulta todo, pero no se registra ni se cobra. El dueño debe comunicarse con nosotros para renovar.",
            },
            {
              q: "¿Por qué no veo todos los módulos del menú?",
              a: "Cada usuario ve solo lo que su rol le permite. El dueño ve todo. Si te falta un módulo, pide que te den el permiso.",
            },
          ],
        },
      ],
    },
    {
      id: "orden",
      heading: "El orden recomendado para empezar",
      blocks: [
        { type: "p", text: "Hazlo en este orden. Cada paso usa lo que armaste en el anterior." },
        {
          type: "steps",
          items: [
            "**Datos de tu empresa.** En **Configuración → Empresa y marca** pon el nombre, RUC, logo y firma. Salen en los contratos y documentos.",
            "**Tus sedes.** En **Sedes** crea cada local. Tu plan define cuántas puedes tener: lo ves en [Tu plan](/help/tu-plan).",
            "**Planes de membresía.** En **Planes** crea lo que vendes: mensual, trimestral, etc. Pon precio, días de duración y cuántos días se puede congelar.",
            "**Tu equipo.** En **Usuarios** crea una cuenta para cada persona y dale su rol: recepcionista, contador, etc. Elige en qué sedes trabaja.",
            "**Abre la caja.** En **Caja** abre la caja de la sede con el efectivo que tienes. Sin caja abierta no puedes cobrar en efectivo. Mira [Caja](/help/caja).",
            "**Registra a tus socios.** En **Socios** crea a cada persona. Mira [Socios](/help/socios).",
            "**Vende su membresía y cóbrala.** En **Membresías** asígnale un plan y en **Pagos** registra lo que pagó. Mira [Membresías](/help/membresias) y [Pagos](/help/pagos).",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "La membresía queda **pendiente** hasta que registras su primer pago. Recién ahí se activa y el socio puede entrar.",
        },
      ],
    },
    {
      id: "sede",
      heading: "La sede en la que estás trabajando",
      blocks: [
        {
          type: "p",
          text: "Arriba, en la barra, eliges la sede. Lo que cobras, la caja que abres y lo que registras va a esa sede. Si trabajas en una sola, ya viene elegida.",
        },
        {
          type: "qa",
          items: [
            {
              q: "¿Por qué no veo la otra sede del gimnasio?",
              a: "Tu usuario solo tiene acceso a ciertas sedes. Solo ves los socios, pagos y cajas de esas sedes. El dueño puede darte acceso a más en **Usuarios**.",
            },
          ],
        },
      ],
    },
    {
      id: "ayuda",
      heading: "Cómo usar esta ayuda",
      blocks: [
        {
          type: "list",
          items: [
            "En cualquier pantalla toca el botón **?** de arriba: te abre la ayuda de esa pantalla.",
            "En **Ayuda**, en el menú, busca por palabras: «congelar», «abono», «cerrar caja».",
            "Cada artículo trae el paso a paso, los casos que pueden pasar y qué significa cada mensaje del sistema.",
          ],
        },
      ],
    },
  ],
};
