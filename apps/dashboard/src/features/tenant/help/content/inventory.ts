import type { HelpArticle } from "../lib/help.types";

export const inventory: HelpArticle = {
  slug: "inventario",
  title: "Inventario",
  summary: "Tu catálogo de productos, proveedores, compras de mercadería y el stock de cada sede.",
  category: "management",
  permissions: ["inventory.view"],
  routes: ["/inventory"],
  keywords: ["producto", "stock", "almacén", "proveedor", "compra", "orden de compra", "mercadería", "sku", "ajuste", "conteo", "suplemento", "agua", "proteína", "igv", "ruc"],
  related: ["ventas", "gastos"],
  sections: [
    {
      id: "para-que",
      heading: "Para qué sirve",
      blocks: [
        {
          type: "p",
          text: "Controla los productos que vendes (agua, suplementos, toallas…) y cuántos hay en cada sede. El stock **sube** cuando recibes una compra y **baja** cuando vendes en [Ventas](/help/ventas). Tiene cinco pestañas: Productos, Categorías, Proveedores, Órdenes de compra y Movimientos.",
        },
      ],
    },
    {
      id: "productos",
      heading: "Crear un producto",
      blocks: [
        {
          type: "steps",
          items: [
            "En **Productos** toca **Nuevo producto**.",
            "Pon **Nombre**, **SKU** (tu código interno, sin espacios y sin repetir) y **Precio de venta**.",
            "Si quieres, elige categoría y pon el costo y una descripción.",
            "Guarda. El producto nace **sin stock** en ninguna sede.",
          ],
        },
        { type: "p", text: "El stock no se escribe en la ficha del producto: entra con una compra o con un ajuste." },
      ],
    },
    {
      id: "comprar",
      heading: "Comprar mercadería (órdenes de compra)",
      blocks: [
        {
          type: "steps",
          items: [
            "Registra a tu proveedor en **Proveedores** (nombre; RUC de 11 dígitos si lo tienes).",
            "En **Órdenes de compra** toca **Nueva orden de compra**.",
            "Elige proveedor, sede, fecha, moneda e IGV, y agrega los productos con su cantidad y costo unitario.",
            "Guarda. La orden queda **Pendiente**: el stock todavía no sube.",
            "Cuando llegue la mercadería, usa **Recibir** y pon la fecha de recepción. Ahí sube el stock de esa sede y se actualiza el costo de cada producto.",
          ],
        },
        {
          type: "note",
          tone: "info",
          text: "Recibir una orden no registra el pago al proveedor. Anótalo en [Gastos](/help/gastos) para que quede en tus cuentas.",
        },
        { type: "p", text: "Una orden solo se edita o elimina mientras está pendiente. Si la compra es en dólares, pon el tipo de cambio: el costo del producto siempre queda en soles y sin IGV." },
      ],
    },
    {
      id: "ajustar",
      heading: "Ajustar el stock (conteo, mermas, stock inicial)",
      blocks: [
        {
          type: "steps",
          items: [
            "En el menú del producto elige **Ajustar stock**.",
            "Elige la sede y escribe el **stock contado** (lo que hay de verdad).",
            "Escribe el motivo: «Stock inicial», «2 botellas rotas», «Conteo de fin de mes».",
            "Guarda. Se registra la diferencia como ajuste.",
          ],
        },
        { type: "p", text: "En **Movimientos** ves todo lo que cambió el stock: compras, ventas, anulaciones y ajustes. Ese historial no se edita ni se borra." },
      ],
    },
    {
      id: "mensajes",
      heading: "Mensajes que puedes ver",
      blocks: [
        {
          type: "errors",
          items: [
            { message: "Este SKU ya está registrado.", fix: "Usa otro código." },
            { message: "El SKU solo admite letras, números, guion, guion bajo y punto (sin espacios).", fix: "Quita espacios y símbolos." },
            { message: "El stock ya es … en esta sede: no hay nada que ajustar.", fix: "El conteo coincide con el sistema." },
            { message: "Describe el motivo con al menos 5 caracteres.", fix: "Explica el ajuste." },
            { message: "No repitas el mismo producto en dos líneas: agrupa la cantidad en una sola.", fix: "Suma la cantidad en una sola línea." },
            { message: "Solo se pueden recibir órdenes de compra en estado pendiente.", fix: "Esa orden ya se recibió o se canceló." },
            { message: "La fecha de recepción no puede ser anterior a la fecha de la orden.", fix: "Revisa la fecha." },
            { message: "El tipo de cambio es obligatorio cuando la orden no es en soles.", fix: "Pon el tipo de cambio del día." },
            { message: "El RUC debe tener 11 dígitos y empezar con 10, 15, 17 o 20.", fix: "Revisa el RUC del proveedor." },
            { message: "El proveedor está desactivado: actívalo para comprarle.", fix: "Actívalo en **Proveedores**." },
            { message: "La sede está desactivada: actívala para registrar compras.", fix: "Activa la sede en **Sedes**." },
          ],
        },
      ],
    },
  ],
};
