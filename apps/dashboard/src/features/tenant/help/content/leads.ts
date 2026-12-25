import type { HelpArticle } from "../lib/help.types";

export const leads: HelpArticle = {
  slug: "leads",
  title: "Leads",
  summary: "Guarda a las personas interesadas, haz su seguimiento hasta que se inscriban y súbelas en Excel.",
  category: "daily",
  permissions: ["leads.view"],
  routes: ["/leads"],
  keywords: ["prospecto", "interesado", "captación", "seguimiento", "contactado", "convertir", "perdido", "importar", "excel", "plantilla", "visitante", "venta"],
  related: ["visitas", "socios", "membresias"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Un **lead** es alguien que todavía no es socio pero puede serlo: preguntó por WhatsApp, vino a ver el local o pagó un pase de día. Aquí anotas a cada uno y sigues su avance hasta que se inscribe.",
        },
        {
          type: "list",
          items: [
            "**Captación:** personas interesadas que aún no pagaron nada.",
            "**Visitantes:** personas que pagaron un pase de día o una clase suelta. Llegan solas desde [Visitas](/help/visitas).",
          ],
        },
        {
          type: "p",
          text: "Cada lead pasa por estas etapas: **Nuevo → Contactado → Interesado → Convertido** (ya es socio). En cualquier momento puede quedar **Perdido**.",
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
            "Ver, crear, editar, eliminar, hacer seguimiento, convertir e importar tienen cada uno su permiso.",
            "Si no ves una acción, tu rol no la tiene.",
          ],
        },
      ],
    },
    {
      id: "crear",
      heading: "Registrar un lead",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Leads** toca **Nuevo lead**.",
            "Escribe **Nombre** y **Teléfono** (obligatorios).",
            "Si quieres, agrega correo, DNI, fecha de nacimiento, **interés** (qué busca), **origen** (Instagram, referido…), **sede de interés**, código promocional y notas.",
            "Indica si **acepta ser contactado**.",
            "Guarda. Queda en la etapa **Nuevo**.",
          ],
        },
      ],
    },
    {
      id: "seguimiento",
      heading: "Hacer el seguimiento",
      blocks: [
        {
          type: "steps",
          items: [
            "Cuando lo llames o le escribas, abre su menú y elige **Marcar contactado**.",
            "Si muestra interés real, elige **Marcar interesado**.",
            "Si decide inscribirse, usa **Convertir en socio**.",
            "Si no va a inscribirse, usa **Marcar perdido** y elige el motivo: precio muy alto, horarios, ubicación lejana, eligió competencia, etc.",
          ],
        },
        {
          type: "p",
          text: "Las etapas van en orden: no se saltan ni se retroceden. Un lead perdido o convertido ya no avanza.",
        },
      ],
    },
    {
      id: "convertir",
      heading: "Convertir en socio",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú del lead elige **Convertir en socio**.",
            "Revisa y completa sus datos: nombres, apellidos, DNI y teléfono son obligatorios.",
            "Confirma. Se crea el socio y el lead queda **Convertido**. Su historial de visitas se conserva.",
            "Ahora véndele su membresía en [Membresías](/help/membresias).",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Convertir crea un socio nuevo, así que cuenta para el límite de socios de [tu plan](/help/tu-plan).",
        },
      ],
    },
    {
      id: "importar",
      heading: "Subir leads desde Excel",
      blocks: [
        {
          type: "steps",
          items: [
            "Toca **Importar Excel** y luego **Descargar plantilla**.",
            "Llena la plantilla desde la fila 2. Solo **nombre** y **telefono** son obligatorias.",
            "Súbela (archivo .xlsx de máximo 2 MB). Si quieres, elige una sede para todos los leads del archivo.",
            "Verás un resumen: filas leídas, creadas y las que se saltaron con su motivo.",
          ],
        },
        {
          type: "p",
          text: "Las filas con un teléfono o DNI que ya existe (como lead o como socio, o repetido en el mismo archivo) se saltan. Si subes el mismo archivo dos veces, no se duplica nada.",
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
              q: "…quiero eliminar un lead que pagó visitas?",
              a: "No se puede, porque esas visitas tienen dinero en caja. Márcalo como perdido.",
            },
            {
              q: "…un lead perdido vuelve interesado?",
              a: "Un lead perdido no se puede convertir. Regístralo de nuevo como lead o créalo directo en [Socios](/help/socios).",
            },
            {
              q: "…llegué al límite de socios de mi plan?",
              a: "No podrás convertir leads hasta liberar espacio o subir de plan.",
            },
            {
              q: "…el lead no quiere que lo contacten?",
              a: "Respeta su decisión: aparece como **No quiere ser contactado**.",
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
            { message: "No se puede eliminar: el lead tiene visitas pagadas registradas. Márcalo como perdido o inactivo.", fix: "Usa **Marcar perdido**." },
            { message: "No se puede convertir un lead marcado como perdido.", fix: "Créalo directo como socio." },
            { message: "Este lead ya está convertido.", fix: "Ya es socio: búscalo en **Socios**." },
            { message: "Este lead ya está cerrado y no puede avanzar.", fix: "Está convertido o perdido." },
            { message: "El archivo no tiene filas con datos. Completa la plantilla desde la fila 2.", fix: "Llena la plantilla debajo de los encabezados." },
            { message: "No se pudo leer el archivo. Usa la plantilla .xlsx sin proteger con contraseña.", fix: "Descarga la plantilla otra vez y no le pongas contraseña." },
            { message: "El archivo no puede superar los 2 MB.", fix: "Divide el archivo en partes más pequeñas." },
            { message: "Ya existe el lead \"…\" con ese teléfono o DNI.", fix: "Esa fila se saltó porque ya está registrada." },
          ],
        },
      ],
    },
  ],
};
