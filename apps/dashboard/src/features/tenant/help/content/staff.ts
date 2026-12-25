import type { HelpArticle } from "../lib/help.types";

export const staff: HelpArticle = {
  slug: "personal",
  title: "Personal",
  summary: "Registra a tus trabajadores con su cargo, sedes y salario, y descarga su contrato.",
  category: "management",
  permissions: ["staff.view"],
  routes: ["/staff"],
  keywords: ["trabajador", "empleado", "cargo", "puesto", "salario", "sueldo", "contrato", "planilla", "recepcionista", "limpieza"],
  related: ["instructores", "usuarios-y-roles"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Aquí guardas la ficha de cada trabajador: datos, cargo, sedes donde trabaja, fecha de ingreso y salario. Desde su ficha puedes descargar su contrato.",
        },
        {
          type: "note",
          tone: "info",
          text: "Registrar a alguien en **Personal** no le da acceso al panel. Para que entre al sistema, créale una cuenta en [Usuarios](/help/usuarios-y-roles).",
        },
      ],
    },
    {
      id: "cargos",
      heading: "Primero: los cargos",
      blocks: [
        {
          type: "p",
          text: "En la pestaña **Cargos** crea los puestos de tu gimnasio: Recepcionista, Entrenador, Limpieza… Cada trabajador tiene uno. No se repiten nombres.",
        },
      ],
    },
    {
      id: "registrar",
      heading: "Registrar a un trabajador",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Personal** toca **Nuevo personal**.",
            "Llena **Nombres**, **Apellidos**, **DNI** (8 dígitos) y elige el **Cargo**.",
            "Elige las **Sedes** donde trabaja (al menos una) y la **Fecha de contratación**.",
            "Si quieres, agrega celular, correo y salario.",
            "Guarda.",
          ],
        },
        {
          type: "list",
          items: [
            "El DNI y el correo no se pueden repetir entre trabajadores.",
            "En el menú del trabajador está **Descargar contrato**, con los datos de tu empresa. Su formato se configura en **Configuración → Documentos**.",
            "Si lo eliminas, puedes **Restaurarlo** después: aparece como **Eliminado** en la lista.",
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
            { message: "Ya existe un empleado con ese DNI.", fix: "Búscalo en la lista; quizá está eliminado y puedes restaurarlo." },
            { message: "Ya existe un empleado con ese correo.", fix: "Usa otro correo." },
            { message: "Elige al menos una sede.", fix: "Marca dónde trabaja." },
            { message: "El cargo no existe o está desactivado.", fix: "Elige otro cargo o créalo en **Cargos**." },
            { message: "Una o más sedes no existen o están desactivadas.", fix: "Elige sedes activas." },
            { message: "Ya existe un cargo con ese nombre.", fix: "Usa otro nombre." },
          ],
        },
      ],
    },
  ],
};
