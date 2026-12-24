/**
 * Textos de las páginas propias (/producto, /hardware, /socios, /planes).
 * Las secciones de la home y estas páginas comparten el contenido de
 * `marketing.content.ts` / `hardware.content.ts` (títulos y bajadas); aquí solo
 * vive el detalle adicional de cada función y el encabezado de /planes.
 */

/** Detalle por función, en el mismo orden que `FEATURES`. */
export const FEATURE_DETAILS: string[][] = [
  [
    "Altas de socios en segundos",
    "Planes, congelamientos y vencimientos",
    "Sabes al toque quién está al día y quién no",
  ],
  [
    "Biométrico facial y de huella, o QR",
    "Registro manual en recepción",
    "Cada entrada valida la membresía y queda registrada",
  ],
  [
    "Cobros con Yape, tarjeta o efectivo",
    "Cierre de caja diario",
    "Caja cuadrada y sin sustos",
  ],
  [
    "Aforo en vivo",
    "Horas pico",
    "Qué sede rinde más",
  ],
  [
    "Ingresos y retención",
    "Proyección de renovaciones",
    "Datos actualizados solos, sin armar planillas",
  ],
  [
    "Una cuenta para todas tus sedes",
    "Permisos por local",
    "Consolidado del grupo en una sola vista",
  ],
];

export const PLANS_PAGE = {
  eyebrow: "Planes",
  title: "Precios claros, sin letra chica",
  description:
    "Elige según cuántas sedes y socios manejas, mira las promociones vigentes y compara qué incluye cada plan.",
} as const;
