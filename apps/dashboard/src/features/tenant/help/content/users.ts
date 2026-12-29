import type { HelpArticle } from "../lib/help.types";

export const users: HelpArticle = {
  slug: "usuarios-y-roles",
  title: "Usuarios, roles y sedes",
  summary: "Crea las cuentas de tu equipo, decide qué puede hacer cada uno y en qué sedes trabaja.",
  category: "management",
  permissions: ["users.view"],
  routes: ["/users"],
  keywords: ["usuario", "cuenta", "acceso", "contraseña", "rol", "permiso", "administrador", "recepcionista", "contador", "sede", "encargado", "desactivar"],
  related: ["personal", "registro-de-actividad", "primeros-pasos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Cada persona que entra al panel necesita su propia cuenta (correo y contraseña). Su **rol** define qué puede hacer y sus **sedes** definen qué ve. Así la recepcionista de Sede Norte solo ve los socios, pagos y caja de Sede Norte.",
        },
        {
          type: "list",
          items: [
            "**Dueño:** ve y hace todo. No se le puede quitar ni cambiar el rol.",
            "**Administrador:** casi todo. Solo el dueño puede crear o modificar administradores.",
            "**Recepcionista, Contador, Instructor:** roles base con lo justo para su trabajo.",
            "**Roles personalizados:** creas los tuyos marcando permiso por permiso.",
          ],
        },
        { type: "p", text: "En la pestaña **Roles y permisos** ves exactamente qué incluye cada rol." },
      ],
    },
    {
      id: "crear",
      heading: "Crear un usuario",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Usuarios** toca **Nuevo usuario**.",
            "Pon **Nombre** y **Email**.",
            "Crea una **Contraseña** de al menos 8 caracteres, con letras y números, y confírmala.",
            "Elige el **Rol** y las **Sedes** donde trabaja (al menos una).",
            "Guarda y entrégale su correo y contraseña en persona.",
          ],
        },
        {
          type: "list",
          items: [
            "Al editar, deja la contraseña en blanco para no cambiarla.",
            "El interruptor **Activo** le quita o devuelve el acceso al instante, sin borrar su historial.",
            "**Cambiar rol** le aplica los nuevos permisos de inmediato.",
          ],
        },
      ],
    },
    {
      id: "roles",
      heading: "Crear un rol a tu medida",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Roles y permisos** toca **Nuevo rol**.",
            "Ponle nombre (por ejemplo «Encargado de sede»).",
            "Marca los permisos que tendrá: están agrupados por módulo.",
            "Guarda y asígnalo a los usuarios que quieras.",
          ],
        },
        { type: "p", text: "Solo puedes dar permisos que tú mismo tienes. Los roles base no se renombran ni se eliminan." },
      ],
    },
    {
      id: "sedes",
      heading: "Cómo funcionan las sedes de cada usuario",
      blocks: [
        {
          type: "list",
          items: [
            "Un usuario solo ve socios, pagos, cajas, asistencias y reportes de **sus sedes**.",
            "Arriba, en la barra, solo puede elegir entre sus sedes.",
            "Nadie puede darse más sedes de las que tiene, ni dárselas a otro.",
            "El dueño ve todas las sedes siempre.",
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
            { q: "…alguien deja de trabajar en el gimnasio?", a: "Desactívalo con el interruptor **Activo**. No puede entrar, pero en el registro de actividad sigue lo que hizo." },
            { q: "…un usuario olvidó su contraseña?", a: "Edita su usuario y ponle una nueva." },
            { q: "…quiero cambiar mi propio rol?", a: "No se puede: nadie cambia su propio rol ni se desactiva a sí mismo. Pídeselo al dueño." },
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
            { message: "El email ya está registrado.", fix: "Usa otro correo o busca a ese usuario." },
            { message: "La contraseña debe tener al menos un número.", fix: "Combina letras y números." },
            { message: "Asigna al menos una sede.", fix: "Marca dónde trabaja." },
            { message: "No puedes asignar un rol con permisos que tú no tienes.", fix: "Pídele al dueño que lo haga." },
            { message: "Solo el propietario del gimnasio puede asignar el rol de administrador.", fix: "Solo el dueño crea administradores." },
            { message: "Solo el propietario puede modificar a un administrador.", fix: "Pídeselo al dueño." },
            { message: "No puedes desactivar tu propia cuenta ni la del propietario.", fix: "Otra persona con permiso debe hacerlo." },
            { message: "No se puede eliminar al propietario del gimnasio.", fix: "La cuenta del dueño no se borra." },
            { message: "Solo puedes dar permisos que tú mismo tienes.", fix: "Desmarca los permisos que no tienes." },
            { message: "No se puede eliminar un rol base del sistema.", fix: "Crea un rol nuevo si necesitas otro." },
            { message: "No tienes acceso a esta sede.", fix: "Esa sede no está entre las tuyas. Pide acceso al dueño." },
          ],
        },
      ],
    },
  ],
};
