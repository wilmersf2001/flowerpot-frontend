import type { HelpArticle } from "../lib/help.types";

export const members: HelpArticle = {
  slug: "socios",
  title: "Socios",
  summary: "Registra a tus clientes, edita sus datos, actívalos o desactívalos y usa su código QR.",
  category: "daily",
  permissions: ["members.view"],
  routes: ["/members"],
  keywords: ["cliente", "alumno", "registrar", "dni", "qr", "eliminar", "restaurar", "desactivar", "buscar", "excel", "exportar"],
  related: ["membresias", "pagos", "tu-plan"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Aquí está la lista de las personas de tu gimnasio. Cada socio tiene sus datos, su código QR para entrar y su historial de membresías. Registrar al socio es el primer paso: después le vendes una membresía y la cobras.",
        },
        {
          type: "p",
          text: "La lista muestra los socios de la **sede elegida arriba**. Busca por nombre o DNI.",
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
            "**Ver la lista:** quien tenga el permiso de ver socios.",
            "**Crear, editar, eliminar y restaurar:** cada acción tiene su propio permiso. Si no ves un botón, tu rol no lo tiene.",
            "**Descargar en Excel:** solo con el permiso de exportar socios.",
            "Cada usuario ve solo los socios de sus sedes. El dueño ve todos.",
          ],
        },
      ],
    },
    {
      id: "crear",
      heading: "Registrar un socio",
      blocks: [
        {
          type: "steps",
          items: [
            "Revisa arriba que esté elegida la sede correcta: el socio queda en esa sede.",
            "En **Socios**, toca **Nuevo socio**.",
            "Llena **Nombres**, **Apellidos** y **DNI**. Son obligatorios.",
            "Si quieres, agrega celular, correo, fecha de nacimiento, género, contacto de emergencia, notas y cómo nos conoció.",
            "Guarda. El socio aparece en la lista con su código QR listo.",
          ],
        },
        {
          type: "list",
          items: [
            "El **DNI** tiene exactamente 8 dígitos y no se puede repetir.",
            "El **celular** tiene 9 dígitos y empieza con 9.",
            "El socio debe ser **mayor de 18 años**.",
            "El **contacto de emergencia** va completo: si pones el nombre, pon también su celular (y al revés). Ese celular debe ser distinto al del socio.",
            "El correo tampoco se puede repetir entre socios.",
          ],
        },
      ],
    },
    {
      id: "editar",
      heading: "Editar, activar o desactivar",
      blocks: [
        {
          type: "steps",
          items: [
            "En la fila del socio abre el menú de acciones y elige **Editar**.",
            "Cambia lo que necesites y guarda. Se revisan las mismas reglas que al crearlo.",
          ],
        },
        {
          type: "p",
          text: "El interruptor de la columna **Activo** lo activa o desactiva al instante. Un socio desactivado **no puede entrar** al gimnasio aunque tenga membresía, y no se le pueden vender membresías nuevas. Úsalo para bloquear a alguien sin borrar su historial.",
        },
      ],
    },
    {
      id: "qr",
      heading: "El código QR del socio",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú de acciones del socio elige **Ver QR**.",
            "Muéstraselo o envíaselo para que lo guarde en su celular.",
            "Al llegar, lo escaneas en **Check-in** y el sistema revisa si puede pasar.",
          ],
        },
      ],
    },
    {
      id: "eliminar",
      heading: "Eliminar y restaurar",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú de acciones elige **Eliminar** y confirma.",
            "El socio queda en la lista con la etiqueta **Eliminado** y deja de contar para el límite de tu plan. Ya no puede entrar ni recibir membresías.",
            "Para recuperarlo, búscalo y en su menú elige **Restaurar**. Vuelve con todo su historial.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "No puedes eliminar a un socio con membresía **activa, congelada o pendiente**. Primero cancélala en [Membresías](/help/membresias).",
        },
      ],
    },
    {
      id: "excel",
      heading: "Descargar la lista en Excel",
      blocks: [
        {
          type: "steps",
          items: [
            "Si quieres, busca primero por nombre o DNI: el Excel respeta esa búsqueda.",
            "Toca **Exportar** y elige si quieres solo la sede elegida o todas tus sedes.",
            "Se descarga un Excel con datos, plan, fechas, días que le quedan, cuánto debe y su última visita. Los eliminados no se incluyen.",
          ],
        },
        {
          type: "p",
          text: "El archivo tiene un máximo de 20 000 filas. Si te pasas, filtra más.",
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
              q: "…el socio ya estuvo antes y lo habíamos eliminado?",
              a: "No lo crees de nuevo: el DNI ya existe. Búscalo, aparece como **Eliminado**: restáuralo y conserva su historial.",
            },
            {
              q: "…llegué al máximo de socios de mi plan?",
              a: "No podrás crear ni restaurar. Mira [Tu plan](/help/tu-plan) para ver tus números y cómo subir de plan.",
            },
            {
              q: "…no encuentro a un socio?",
              a: "Revisa la sede elegida arriba: la lista solo muestra esa sede. Si es de otra sede a la que no tienes acceso, no lo verás.",
            },
            {
              q: "…un socio es menor de edad?",
              a: "El sistema no lo deja registrar. Solo se aceptan socios mayores de 18 años.",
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
            { message: "El DNI ya está registrado para otro socio.", fix: "Busca ese DNI en la lista. Si aparece como Eliminado, restáuralo." },
            { message: "El DNI debe tener exactamente 8 dígitos.", fix: "Revisa que no falten ni sobren números." },
            { message: "El celular debe tener 9 dígitos y empezar con 9.", fix: "Escribe solo los 9 números, sin +51 ni espacios." },
            { message: "El socio debe ser mayor de 18 años.", fix: "Revisa la fecha de nacimiento." },
            { message: "Debe ser distinto al celular del socio.", fix: "El contacto de emergencia debe ser otra persona." },
            { message: "El correo ya está registrado para otro socio.", fix: "Usa otro correo o déjalo vacío." },
            { message: "El socio tiene una membresía activa, congelada o pendiente. Cancélala antes de eliminarlo.", fix: "Cancela su membresía en **Membresías** y luego elimínalo." },
            { message: "Tu plan … permite hasta … socio(s).", fix: "Llegaste al límite. Elimina socios que ya no vienen o sube de plan." },
          ],
        },
      ],
    },
  ],
};
