import type { HelpArticle } from "../lib/help.types";

export const devices: HelpArticle = {
  slug: "lectores",
  title: "Lectores de huella o rostro",
  summary: "Asigna cada lector a su sede y registra a tus socios para que entren con su huella o su rostro.",
  category: "settings",
  permissions: ["devices.view"],
  routes: ["/readers"],
  keywords: ["lector", "biométrico", "huella", "rostro", "zkteco", "puerta", "torniquete", "dispositivo", "en línea", "sin conexión"],
  related: ["asistencia-y-check-in", "tu-plan", "socios"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Si tu plan incluye **entrada con lector ZKTeco**, el socio marca con su huella o su rostro y el sistema decide si pasa, con las mismas reglas del check-in. Nosotros asignamos los lectores a tu gimnasio; tú eliges su sede y nombre.",
        },
      ],
    },
    {
      id: "configurar",
      heading: "Configurar un lector nuevo",
      blocks: [
        {
          type: "steps",
          items: [
            "Cuando te asignemos un lector, verás «Tienes 1 lector pendiente de sede».",
            "En **Lectores** abre el lector y elige su **Sede**.",
            "Ponle un **Nombre** fácil, por ejemplo «Entrada principal».",
            "Guarda. Su estado pasa a **En línea** cuando se conecta.",
          ],
        },
      ],
    },
    {
      id: "socios",
      heading: "Registrar la huella o el rostro de un socio",
      blocks: [
        {
          type: "steps",
          items: [
            "Registra al socio en [Socios](/help/socios). Se envía solo, con su nombre, a todos tus lectores.",
            "En el lector, busca al socio por su nombre y registra su huella o su rostro siguiendo las instrucciones del aparato.",
            "Listo: desde ahora entra marcando.",
          ],
        },
        {
          type: "p",
          text: "Si eliminas a un socio, se borra solo de los lectores. Si lo restauras, vuelve a enviarse.",
        },
      ],
    },
    {
      id: "estados",
      heading: "Estados del lector",
      blocks: [
        {
          type: "list",
          items: [
            "**En línea:** conectado y funcionando.",
            "**Sin conexión:** no se comunica. Revisa que tenga corriente e internet. Las marcaciones que guardó se envían cuando vuelva.",
            "**Pendiente de sede:** falta elegir su sede.",
          ],
        },
        {
          type: "p",
          text: "Las marcaciones de hoy y las que necesitan atención las ves en [Check-in](/help/asistencia-y-check-in), en el panel **Lector biométrico**.",
        },
      ],
    },
  ],
};
