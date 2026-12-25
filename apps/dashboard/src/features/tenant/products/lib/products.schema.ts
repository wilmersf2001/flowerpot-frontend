import { z } from "zod";
import { boundedText, numericText, optionalText } from "@/features/_shared/form-schema";
import type { AdjustStockInput, CreateProductInput, ProductRow, UpdateProductInput } from "./products.types";

export const productFormSchema = z.object({
  product_category_id: z.string(),
  name: boundedText("El nombre", { min: 2, max: 150 }),
  description: optionalText(2000),
  // Igual que la API: letras, números, guion, guion bajo y punto, sin espacios.
  sku: boundedText("El SKU", { max: 50 }).regex(
    /^[A-Za-z0-9._-]+$/,
    "El SKU solo admite letras, números, guion, guion bajo y punto (sin espacios).",
  ),
  sale_price: numericText("El precio de venta", { min: 0.01, max: 99999.99, decimals: 2 }),
  cost: optionalText(20)
    .refine(
      (value) =>
        value === "" ||
        (Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 99999.99),
      "El costo debe ser un número entre 0 y 99999.99.",
    )
    .refine(
      (value) => value === "" || (value.split(".")[1] ?? "").length <= 2,
      "El costo admite como máximo 2 decimales.",
    ),
});

export type ProductForm = z.infer<typeof productFormSchema>;

export const productFormDefaults: ProductForm = {
  product_category_id: "",
  name: "",
  description: "",
  sku: "",
  sale_price: "",
  cost: "",
};

/** Campos que el backend puede devolver como error de validación. */
export const PRODUCT_FORM_FIELDS = [
  "product_category_id",
  "name",
  "description",
  "sku",
  "sale_price",
  "cost",
] as const satisfies readonly (keyof ProductForm)[];

/** Prellena el formulario con los datos de un producto existente (modo edición). */
export function productToForm(product: ProductRow): ProductForm {
  return {
    product_category_id:
      product.product_category_id == null ? "" : String(product.product_category_id),
    name: product.name,
    description: product.description,
    sku: product.sku,
    sale_price: String(product.sale_price),
    cost: product.cost ? String(product.cost) : "",
  };
}

/** Convierte el formulario validado al cuerpo de `POST /products`. */
export function toCreateProductInput(form: ProductForm): CreateProductInput {
  return {
    product_category_id: form.product_category_id ? Number(form.product_category_id) : null,
    name: form.name,
    description: form.description || null,
    sku: form.sku,
    sale_price: Number(form.sale_price),
    cost: form.cost ? Number(form.cost) : undefined,
  };
}

/** Convierte el formulario validado al cuerpo de `PATCH /products/{id}`. */
export function toUpdateProductInput(form: ProductForm): UpdateProductInput {
  return {
    product_category_id: form.product_category_id ? Number(form.product_category_id) : null,
    name: form.name,
    description: form.description || null,
    sku: form.sku,
    sale_price: Number(form.sale_price),
    cost: form.cost ? Number(form.cost) : undefined,
  };
}

// ─── Ajuste de stock ────────────────────────────────────────────────────────

/** Igual que `AdjustStockRequest` de la API. */
export const adjustStockFormSchema = z.object({
  branch_id: z.string().trim().min(1, "La sede es obligatoria."),
  new_quantity: numericText("El stock contado", { min: 0, max: 99999, decimals: 0 }),
  reason: boundedText("El motivo", { min: 5, max: 255 }),
});

export type AdjustStockForm = z.infer<typeof adjustStockFormSchema>;

export const ADJUST_STOCK_FORM_FIELDS = ["branch_id", "new_quantity", "reason"] as const satisfies readonly (keyof AdjustStockForm)[];

export function toAdjustStockInput(form: AdjustStockForm): AdjustStockInput {
  return {
    branch_id: Number(form.branch_id),
    new_quantity: Number(form.new_quantity),
    reason: form.reason,
  };
}
