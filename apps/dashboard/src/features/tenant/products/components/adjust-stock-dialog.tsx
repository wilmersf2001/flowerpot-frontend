"use client";

import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { useSelectedBranch } from "@/components/branch";
import {
  AppDialog,
  Field,
  TextareaField,
  TextField,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { stockInBranch, useAdjustStock } from "../lib/products.hooks";
import {
  ADJUST_STOCK_FORM_FIELDS,
  adjustStockFormSchema,
  toAdjustStockInput,
  type AdjustStockForm,
} from "../lib/products.schema";
import type { ProductRow } from "../lib/products.types";

const FORM_ID = "adjust-stock-form";

/**
 * Ajuste manual de stock (`POST /products/{id}/stock-adjustments`): se
 * escribe el stock REAL contado en una sede y el motivo (stock inicial,
 * merma, conteo). La API registra la diferencia como movimiento "ajuste".
 * Solo se ofrecen las sedes donde trabaja el usuario.
 */
export function AdjustStockDialog({
  product,
  onOpenChangeAction,
}: {
  product: ProductRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const adjustStock = useAdjustStock();
  const { branches, selectedBranchId } = useSelectedBranch();
  const open = product !== null;

  const branchOptions: ComboboxOption[] = useMemo(
    () => branches.map((branch) => ({ value: branch.id, label: branch.name })),
    [branches],
  );

  const form = useForm<AdjustStockForm>({
    resolver: zodResolver(adjustStockFormSchema),
    defaultValues: { branch_id: selectedBranchId ?? "", new_quantity: "", reason: "" },
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "adjust-stock");

  useEffect(() => {
    if (open) reset({ branch_id: selectedBranchId ?? "", new_quantity: "", reason: "" });
  }, [open, reset, selectedBranchId]);

  const branchId = useWatch({ control, name: "branch_id" });
  const newQuantityText = useWatch({ control, name: "new_quantity" });
  const current = product ? stockInBranch(product, branchId || null) : 0;
  const newQuantity = Number(newQuantityText);
  const difference =
    newQuantityText !== "" && Number.isInteger(newQuantity) && newQuantity >= 0
      ? newQuantity - current
      : null;

  const onSubmit = handleSubmit(
    useResourceFormSubmit<AdjustStockForm, ProductRow>({
      form,
      fields: ADJUST_STOCK_FORM_FIELDS,
      submit: (values) => {
        if (!product) throw new Error("No hay producto seleccionado.");
        return adjustStock.mutateAsync({ id: product.id, input: toAdjustStockInput(values) });
      },
      successMessage: (values) => `Stock de "${product?.name ?? ""}" ajustado a ${values.new_quantity}.`,
      errorMessage: "No se pudo ajustar el stock.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title={`Ajustar stock: ${product?.name ?? ""}`}
      description="Escribe el stock real que contaste en la sede. Sirve para cargar el stock inicial, descontar productos rotos o vencidos, o corregir después de un conteo. La diferencia queda en el historial de movimientos con tu nombre y el motivo."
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
            {isSubmitting ? "Guardando…" : "Guardar ajuste"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Sede" htmlFor="adjust-stock-branch" error={errors.branch_id?.message}>
          <Controller
            control={control}
            name="branch_id"
            render={({ field }) => (
              <Combobox
                id="adjust-stock-branch"
                value={field.value}
                onValueChange={field.onChange}
                options={branchOptions}
                placeholder="Selecciona una sede"
                aria-invalid={errors.branch_id ? true : undefined}
              />
            )}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium">Stock actual</span>
            <span className="text-lg font-semibold">{branchId ? current : "—"}</span>
          </div>
          <TextField
            {...bind("new_quantity")}
            label="Stock contado"
            type="number"
            inputMode="numeric"
            min={0}
            step="1"
            placeholder="0"
            autoFocus
          />
        </div>

        {difference !== null && branchId ? (
          <p className={`text-sm ${difference < 0 ? "text-destructive" : "text-muted-foreground"}`}>
            {difference === 0
              ? "Es el mismo stock: no hay nada que ajustar."
              : difference > 0
                ? `Se registrará una entrada de ${difference} ${difference === 1 ? "unidad" : "unidades"}.`
                : `Se registrará una salida de ${-difference} ${difference === -1 ? "unidad" : "unidades"}.`}
          </p>
        ) : null}

        <TextareaField
          {...bind("reason")}
          label="Motivo"
          placeholder="Stock inicial / 2 botellas rotas / conteo de fin de mes…"
        />
      </form>
    </AppDialog>
  );
}
