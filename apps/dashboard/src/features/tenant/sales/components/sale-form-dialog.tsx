"use client";

import { useEffect } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { useSelectedBranch } from "@/components/branch";
import { AppDialog, AsyncCombobox, Field, TextField, useFieldBinder, useResourceFormSubmit } from "@/features/_shared";
import { formatMoney } from "@/features/_shared/format";
import { useMemberOptions } from "@/features/tenant/members";
import { stockInBranch, useSellableProductOptions } from "@/features/tenant/products";
import { SALE_PAYMENT_METHOD_LABELS, SALE_PAYMENT_METHODS } from "../lib/sales.constants";
import { useCreateSale } from "../lib/sales.hooks";
import {
  saleFormDefaults,
  saleFormFields,
  saleFormSchema,
  saleItemFormDefault,
  toCreateSaleInput,
  type SaleForm,
} from "../lib/sales.schema";
import type { SaleRow } from "../lib/sales.types";

const FORM_ID = "sale-form";

const VISITOR_OPTION: ComboboxOption = { value: "", label: "Visitante (sin socio)" };

const PAYMENT_METHOD_OPTIONS: ComboboxOption[] = SALE_PAYMENT_METHODS.map((method) => ({
  value: method,
  label: SALE_PAYMENT_METHOD_LABELS[method],
}));

/** Diálogo de nueva venta (`POST /sales`). No hay edición: solo alta o anulación. */
export function SaleFormDialog({
  open,
  onOpenChangeAction,
}: {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const createSale = useCreateSale();
  const memberOptions = useMemberOptions(open);
  const { selectedBranchId } = useSelectedBranch();
  // Solo productos activos; cada opción muestra precio y stock de la sede activa.
  const { source: productOptions, getProduct } = useSellableProductOptions(open, selectedBranchId);

  const form = useForm<SaleForm>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: saleFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "sale");
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = useWatch({ control, name: "items" });

  // Precio, subtotal y stock por línea, con los datos del producto elegido.
  const lines = (items ?? []).map((item) => {
    const product = item?.product_id ? getProduct(item.product_id) : undefined;
    const quantity = Number(item?.quantity);
    const validQuantity = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
    return product
      ? {
          price: Number(product.sale_price),
          subtotal: Number(product.sale_price) * validQuantity,
          stock: stockInBranch(product, selectedBranchId),
          quantity: validQuantity,
        }
      : null;
  });
  const total = lines.reduce((sum, line) => sum + (line?.subtotal ?? 0), 0);

  useEffect(() => {
    if (open) reset(saleFormDefaults);
  }, [open, reset]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<SaleForm, SaleRow>({
      form,
      fields: saleFormFields(fields.length),
      submit: (values) => createSale.mutateAsync(toCreateSaleInput(values)),
      successMessage: (values) => `Venta registrada${values.member_id ? "" : " (visitante)"}.`,
      errorMessage: "No se pudo registrar la venta.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-2xl"
      title="Nueva venta"
      description="Descuenta el stock de la sede activa al instante y registra el ingreso: en efectivo en la caja de hoy; digital en la sede."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChangeAction(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? "Registrando…" : "Registrar venta"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Socio" htmlFor="sale-member" hint="Opcional. Déjalo vacío para un visitante.">
            <Controller
              control={control}
              name="member_id"
              render={({ field }) => (
                <AsyncCombobox
                  id="sale-member"
                  value={field.value}
                  onValueChange={field.onChange}
                  source={memberOptions}
                  selectedOption={VISITOR_OPTION}
                  placeholder="Visitante (sin socio)"
                  searchPlaceholder="Buscar socio…"
                  emptyText="Sin socios."
                />
              )}
            />
          </Field>

          <Field
            label="Método de pago"
            htmlFor="sale-payment-method"
            error={errors.payment_method?.message}
          >
            <Controller
              control={control}
              name="payment_method"
              render={({ field }) => (
                <Combobox
                  id="sale-payment-method"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={PAYMENT_METHOD_OPTIONS}
                  aria-invalid={errors.payment_method ? true : undefined}
                />
              )}
            />
          </Field>
        </div>

        <TextField
          {...bind("payment_reference")}
          label="Referencia de pago"
          hint="Opcional. N.º de operación de Yape/Plin/transferencia."
          placeholder="OP-889912"
        />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Productos</span>
            <Button type="button" variant="outline" size="sm" onClick={() => append(saleItemFormDefault)}>
              <Plus className="size-4" />
              Agregar producto
            </Button>
          </div>

          {errors.items?.message ? (
            <p className="text-xs text-destructive">{errors.items.message}</p>
          ) : null}

          <div className="flex flex-col gap-3">
            {fields.map((field, index) => {
              const itemErrors = errors.items?.[index];
              return (
                <div key={field.id} className="grid grid-cols-[1fr_7rem_2rem] items-start gap-2">
                  <Field
                    label={index === 0 ? "Producto" : ""}
                    htmlFor={`sale-item-${index}-product`}
                    error={itemErrors?.product_id?.message}
                  >
                    <Controller
                      control={control}
                      name={`items.${index}.product_id`}
                      render={({ field: productField }) => (
                        <AsyncCombobox
                          id={`sale-item-${index}-product`}
                          value={productField.value}
                          onValueChange={productField.onChange}
                          source={productOptions}
                          placeholder="Producto"
                          searchPlaceholder="Buscar producto…"
                          emptyText="Sin productos."
                          aria-invalid={itemErrors?.product_id ? true : undefined}
                        />
                      )}
                    />
                  </Field>

                  <TextField
                    {...bind(`items.${index}.quantity`)}
                    error={itemErrors?.quantity}
                    label={index === 0 ? "Cantidad" : ""}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step="1"
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-auto text-destructive hover:text-destructive"
                    disabled={fields.length <= 1}
                    onClick={() => remove(index)}
                    aria-label="Quitar producto"
                  >
                    <Trash2 className="size-4" />
                  </Button>

                  {lines[index] ? (
                    <p
                      className={`col-span-3 -mt-1 text-xs ${
                        lines[index].quantity > lines[index].stock
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {formatMoney(lines[index].price)} c/u · Subtotal{" "}
                      {formatMoney(lines[index].subtotal)} · Stock en la sede: {lines[index].stock}
                      {lines[index].quantity > lines[index].stock ? " (no alcanza)" : ""}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <span className="text-sm font-medium">Total</span>
            <span className="text-lg font-semibold">{formatMoney(total)}</span>
          </div>
        </div>
      </form>
    </AppDialog>
  );
}
