import type { HelpArticle } from "../lib/help.types";

export const instructors: HelpArticle = {
  slug: "instructores",
  title: "Instructores",
  summary: "Marca qué trabajadores dictan clases, sus especialidades, su tarifa y su disponibilidad semanal.",
  category: "management",
  permissions: ["instructors.view"],
  routes: ["/instructors"],
  keywords: ["instructor", "entrenador", "profesor", "coach", "especialidad", "disponibilidad", "tarifa", "horario"],
  related: ["clases", "personal"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Un instructor es un trabajador de [Personal](/help/personal) que dicta clases. Aquí guardas sus **especialidades**, su **tarifa por clase** y los días y horas en que está disponible. Luego lo eliges al armar los horarios de [Clases](/help/clases).",
        },
      ],
    },
    {
      id: "crear",
      heading: "Registrar a un instructor",
      blocks: [
        {
          type: "steps",
          items: [
            "Primero registra a la persona en **Personal**.",
            "Si aún no tienes, crea las **Especialidades** (Spinning, Yoga, Funcional…) en su pestaña.",
            "En **Instructores** toca **Nuevo instructor** y elige al trabajador.",
            "Marca sus especialidades, la fecha de inicio, la tarifa por clase y una biografía corta si quieres.",
            "Guarda.",
          ],
        },
        { type: "p", text: "Cada trabajador puede ser instructor una sola vez. Después ya no se puede cambiar a qué persona corresponde." },
      ],
    },
    {
      id: "disponibilidad",
      heading: "Disponibilidad semanal",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú del instructor elige **Horarios**.",
            "Agrega bloques: día, sede, hora de inicio y de fin.",
            "Guarda. Te sirve para saber cuándo puedes asignarle clases.",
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
            { message: "Este empleado ya tiene un registro de instructor.", fix: "Búscalo en la lista de instructores, también entre los eliminados." },
            { message: "Ya existe una especialidad con ese nombre.", fix: "Usa la que ya existe." },
            { message: "La hora de fin debe ser posterior a la hora de inicio.", fix: "Revisa las horas del bloque." },
            { message: "La tarifa por clase no puede ser negativa.", fix: "Pon 0 o un monto positivo." },
          ],
        },
      ],
    },
  ],
};
