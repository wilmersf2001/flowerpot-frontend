import type { HelpArticle } from "../lib/help.types";

export const cashRegister: HelpArticle = {
  slug: "caja",
  title: "Caja",
  summary: "Abre la caja del día, registra entradas y salidas, cuadra el efectivo al cierre y revisa lo digital.",
  category: "daily",
  permissions: ["cash_register.view"],
  routes: ["/cash-register"],
  keywords: ["abrir", "cerrar", "cuadre", "efectivo", "faltante", "sobrante", "movimiento", "ingreso", "egreso", "retiro", "anular", "entregar", "digital", "yape", "historial", "turno"],
  related: ["pagos", "membresias", "primeros-pasos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "La caja controla el **efectivo** del cajón de cada sede, día por día. La abres al empezar, cada cobro en efectivo entra solo, y al cerrar cuentas los billetes para ver si cuadra.",
        },
        {
          type: "list",
          items: [
            "**Efectivo:** es lo único que se cuenta. Necesita una caja abierta hoy.",
            "**Digital** (Yape, Plin, transferencia, POS, Culqi): no entra al cajón. Se guarda por sede y fecha, y lo concilias con tus apps y el banco.",
            "Cada sede tiene su propia caja. Solo puede haber **una caja abierta por sede**.",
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
            "Ver la caja, abrirla, cerrarla, registrar movimientos y ver el historial tienen cada uno su permiso.",
            "Cada usuario ve solo las cajas de sus sedes.",
          ],
        },
      ],
    },
    {
      id: "abrir",
      heading: "Abrir la caja",
      blocks: [
        {
          type: "steps",
          items: [
            "Revisa arriba que esté elegida la sede correcta.",
            "En **Caja** toca **Abrir caja**.",
            "En **Monto de apertura** pon el efectivo con el que empiezas. Ya viene lo que quedó en el último cierre.",
            "Si abres con otro monto, el sistema te pide **¿Por qué abres con otro monto?** Escribe el motivo.",
            "Confirma. Ya puedes cobrar en efectivo.",
          ],
        },
      ],
    },
    {
      id: "movimientos",
      heading: "Registrar entradas y salidas",
      blocks: [
        {
          type: "p",
          text: "Los cobros de membresías, ventas y visitas entran **solos** a la caja. Usa **Nuevo movimiento** solo para lo demás: una inscripción cobrada aparte, compra de insumos, un retiro, un depósito al banco, etc.",
        },
        {
          type: "steps",
          items: [
            "Toca **Nuevo movimiento**.",
            "Elige **Ingreso** o **Egreso**, la **categoría** y el **canal**.",
            "Pon el **monto** y una **descripción** clara («Compra de lejía», «Retiro para depósito»).",
            "Guarda.",
          ],
        },
        {
          type: "list",
          items: [
            "Un egreso en efectivo no puede ser mayor al efectivo que hay en caja.",
            "Si te equivocaste, usa **Anular** con un motivo (mínimo 5 letras). El movimiento queda tachado y la caja se recalcula.",
            "Una caja **cerrada** ya no se modifica. Para corregir, registra un movimiento nuevo en la caja de hoy.",
          ],
        },
        {
          type: "note",
          tone: "warning",
          text: "Lo que entra o sale solo (cobros de membresías, devoluciones, ventas, gastos y mantenimientos) **no se anula desde Caja**: no verás «Anular». Corrígelo en su módulo: un cobro de membresía se **reembolsa** en [Pagos](/help/pagos), una venta se anula en Ventas y un gasto en Gastos. Así ese registro y la caja quedan iguales.",
        },
      ],
    },
    {
      id: "cerrar",
      heading: "Cerrar la caja y cuadrar",
      blocks: [
        {
          type: "steps",
          items: [
            "Toca **Cerrar caja**.",
            "Mira el **Efectivo esperado en caja**: apertura + entradas − salidas en efectivo.",
            "Cuenta los billetes y monedas y ponlo en **Conteo físico de efectivo**.",
            "El sistema te muestra la diferencia: sobrante, faltante o cuadre exacto.",
            "En **¿Cuánto se entrega?** pon el dinero que entregas (por ejemplo al dueño) y **¿A quién?**. Usa **Entregar todo** o **Dejar todo en caja**.",
            "Agrega notas si hubo algo raro y confirma. Lo que no entregas **queda en caja para mañana** y será la apertura sugerida.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Si hay **gastos en efectivo sin aprobar** de esa sede, el cierre te avisa: si el dinero ya salió del cajón, por eso verías un faltante.",
        },
      ],
    },
    {
      id: "digital",
      heading: "Lo digital y el historial",
      blocks: [
        {
          type: "list",
          items: [
            "En el resumen de la caja ves **Por canal**: entradas, salidas y neto de efectivo, Yape, Plin, transferencia, POS y Culqi.",
            "En la sección **Digital** ves los movimientos digitales de la sede entre dos fechas, aunque no haya caja.",
            "En **Historial de cajas** ves las cajas anteriores, quién las abrió y cerró, y su diferencia. Toca **Ver detalle** para ver sus movimientos.",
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
              q: "…me olvidé de cerrar la caja de ayer?",
              a: "No podrás cobrar en efectivo hoy. Cierra la de ayer con su conteo y abre la de hoy.",
            },
            {
              q: "…intento abrir otra caja en la misma sede?",
              a: "No se puede: solo una abierta por sede. Cierra la que está abierta.",
            },
            {
              q: "…la sede está desactivada?",
              a: "No puedes abrir su caja. Actívala primero en **Sedes**.",
            },
            {
              q: "…me equivoqué en un movimiento de una caja ya cerrada?",
              a: "No se puede anular. Registra un movimiento de corrección en la caja de hoy y explica el motivo en la descripción.",
            },
            {
              q: "…registré mal el cobro de una membresía?",
              a: "No lo anules en Caja (no se puede). Reembolsa el pago en [Pagos](/help/pagos) y vuelve a cobrarlo bien.",
            },
            {
              q: "…cobré un Yape y no lo veo en el efectivo esperado?",
              a: "Es correcto: lo digital no entra al cajón. Lo ves en **Por canal** y en **Digital**.",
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
            { message: "Ya existe una caja abierta desde el …. Ciérrala antes de abrir una nueva (ID: …).", fix: "Cierra la caja abierta de esa sede." },
            { message: "En el último cierre quedaron S/ …. Indica por qué abres con otro monto.", fix: "Escribe el motivo o abre con el monto que quedó." },
            { message: "La sede está desactivada: actívala para operar su caja.", fix: "Activa la sede en **Sedes**." },
            { message: "No hay ninguna caja abierta para cerrar.", fix: "Esa sede no tiene caja abierta." },
            { message: "No hay ninguna caja abierta para registrar movimientos en efectivo.", fix: "Abre la caja o registra el movimiento por un canal digital." },
            { message: "Saldo insuficiente en caja. Disponible: S/ …, monto solicitado: S/ ….", fix: "No hay tanto efectivo. Revisa el monto." },
            { message: "No puedes entregar más de lo que contaste.", fix: "El monto entregado debe ser igual o menor al conteo." },
            { message: "Indica a quién entregas el dinero.", fix: "Escribe el nombre de quien recibe." },
            { message: "La caja de este movimiento ya está cerrada y no se modifica. Registra un movimiento de corrección en la caja abierta.", fix: "Haz un movimiento nuevo hoy." },
            { message: "Este movimiento ya fue anulado anteriormente.", fix: "No hay nada más que hacer." },
            { message: "Este cobro es de un pago de membresía. Para devolverlo, usa «Reembolsar» en Pagos.", fix: "Haz el reembolso en **Pagos**." },
            { message: "Este cobro es de una venta. Anúlala desde Ventas.", fix: "Anula la venta en **Ventas**: la caja se corrige sola." },
            { message: "Esta salida es de un gasto. Anúlalo desde Gastos.", fix: "Anula el gasto en **Gastos**." },
            { message: "Esta salida es la devolución de un pago y no se anula desde Caja. Si fue un error, registra un ingreso de corrección.", fix: "Registra un **Nuevo movimiento** de ingreso explicando el error." },
            { message: "El motivo debe tener al menos 5 caracteres.", fix: "Explica un poco más por qué anulas." },
          ],
        },
      ],
    },
  ],
};
