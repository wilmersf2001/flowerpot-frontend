"use client";

import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  DateField,
  Field,
  TextField,
  TextareaField,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { isOverdue } from "../lib/payment-balance";
import { useAddInstallment } from "../lib/payments.hooks";
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, formatSoles } from "../lib/payments.constants";
import {
  INSTALLMENT_FORM_FIELDS,
  installmentFormDefaults,
  installmentFormSchema,
  leavesBalance,
  toCreateInstallmentInput,
  type InstallmentForm,
} from "../lib/payments.schema";
import type { PaymentRow } from "../lib/payments.types";
import { BalanceDueDateField } from "./balance-due-date-field";

const FORM_ID = "installment-form";

const PAYMENT_METHOD_OPTIONS: ComboboxOption[] = PAYMENT_METHODS.map((method) => ({
  value: method,
  label: PAYMENT_METHOD_LABELS[method],
}));

/**
 * Diálogo de abono adicional (`POST /payments/{id}/installments`). El padre
 * pasa el pago al que se le agrega el abono (o `null` para cerrar). El
 * backend valida que el monto no supere el saldo pendiente.
 */
export function AddInstallmentDialog({
  payment,
  onOpenChangeAction,
  onSavedAction,
}: {
  payment: Pick<PaymentRow, "id" | "balance_due" | "balance_due_date"> | null;
  onOpenChangeAction: (open: boolean) => void;
  /** Pago actualizado tras registrar el abono. */
  onSavedAction?: (payment: PaymentRow) => void;
}) {
  const addInstallment = useAddInstallment();
  const open = payment !== null;

  // El tope del abono es el saldo pendiente de este pago.
  const balance = payment?.balance_due ?? 0;
  // Si ya hay una fecha vigente se mantiene; una vencida hay que acordarla de nuevo.
  const dueDate = isOverdue(payment?.balance_due_date)
    ? ""
    : (payment?.balance_due_date ?? "");
  const schema = useMemo(() => installmentFormSchema(balance), [balance]);
  const form = useForm<InstallmentForm>({
    resolver: zodResolver(schema),
    defaultValues: installmentFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "installment");
  const amount = useWatch({ control, name: "amount" });

  // Lo usual es que pague todo el saldo: se precarga.
  useEffect(() => {
    if (!open) return;
    reset({
      ...installmentFormDefaults,
      amount: balance.toFixed(2),
      balance_due_date: dueDate,
    });
  }, [open, balance, dueDate, reset]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<InstallmentForm, PaymentRow>({
      form,
      fields: INSTALLMENT_FORM_FIELDS,
      submit: (values) => {
        if (!payment) throw new Error("No hay pago seleccionado.");
        return addInstallment.mutateAsync({
          id: payment.id,
          input: toCreateInstallmentInput(values, balance),
        });
      },
      successMessage: () => "Abono registrado.",
      errorMessage: "No se pudo registrar el abono.",
      onSuccess: (saved) => {
        onOpenChangeAction(false);
        onSavedAction?.(saved);
      },
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title="Agregar abono"
      description={
        payment
          ? `Saldo pendiente: ${formatSoles(payment.balance_due)}.`
          : undefined
      }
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
            {isSubmitting ? "Registrando…" : "Registrar abono"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <TextField
          {...bind("amount")}
          label="Monto del abono"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="50.00"
        />

        {leavesBalance(amount, balance) ? (
          <BalanceDueDateField
            form={form}
            idPrefix="installment"
            hint={`Quedarán ${formatSoles(balance - Number(amount))} por pagar.`}
          />
        ) : null}

        <Field
          label="Método de pago"
          htmlFor="installment-method"
          error={errors.payment_method?.message}
        >
          <Controller
            control={control}
            name="payment_method"
            render={({ field }) => (
              <Combobox
                id="installment-method"
                value={field.value}
                onValueChange={field.onChange}
                options={PAYMENT_METHOD_OPTIONS}
                aria-invalid={errors.payment_method ? true : undefined}
              />
            )}
          />
        </Field>

        <TextField
          {...bind("reference_code")}
          label="Referencia"
          hint="Nº de operación Yape/Plin, código de transferencia o voucher POS. Opcional en efectivo."
          placeholder="OP-123456"
        />

        <DateField
          form={form}
          name="paid_at"
          idPrefix="installment"
          label="Fecha de pago"
          hint="Opcional. Si se deja vacío, se usa la fecha y hora actual."
          toDate={new Date()}
        />

        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Observaciones del abono…"
        />
      </form>
    </AppDialog>
  );
}
