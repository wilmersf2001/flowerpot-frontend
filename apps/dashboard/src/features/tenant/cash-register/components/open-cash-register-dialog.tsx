"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import {
  AppDialog,
  TextField,
  TextareaField,
  useFieldBinder,
  useResourceFormSubmit,
  formatDateTime,
} from "@/features/_shared";
import {
  useLastCashClosing,
  useOpenCashRegister,
} from "../lib/cash-register.hooks";
import {
  OPEN_CASH_REGISTER_FORM_FIELDS,
  openCashRegisterFormDefaults,
  openCashRegisterFormSchema,
  toOpenCashRegisterInput,
  type OpenCashRegisterForm,
} from "../lib/cash-register.schema";
import type { CashRegisterRow } from "../lib/cash-register.types";

const FORM_ID = "open-cash-register-form";

/** Diálogo de apertura de caja (`POST /cash-register/open`) para la sede activa. */
export function OpenCashRegisterDialog({
  open,
  onOpenChangeAction,
}: {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const openCashRegister = useOpenCashRegister();
  // El efectivo que quedó al cerrar la última caja es con el que se abre hoy.
  const lastClosing = useLastCashClosing(open);
  const suggested = lastClosing.data?.remaining_balance;

  const form = useForm<OpenCashRegisterForm>({
    resolver: zodResolver(openCashRegisterFormSchema),
    defaultValues: openCashRegisterFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "open-cash-register");

  const openingBalance = useWatch({ control, name: "opening_balance" });
  // Se abre con otro monto que el que quedó: hay que decir por qué.
  const differs =
    suggested != null &&
    openingBalance !== "" &&
    Math.abs(Number(openingBalance) - suggested) >= 0.01;

  useEffect(() => {
    if (!open) return;
    reset({
      ...openCashRegisterFormDefaults,
      opening_balance: suggested != null ? suggested.toFixed(2) : "",
    });
  }, [open, suggested, reset]);

  const submit = useResourceFormSubmit<OpenCashRegisterForm, CashRegisterRow>({
    form,
    fields: OPEN_CASH_REGISTER_FORM_FIELDS,
    submit: (values) =>
      openCashRegister.mutateAsync(
        toOpenCashRegisterInput(
          differs ? values : { ...values, opening_difference_reason: "" },
        ),
      ),
    successMessage: () => "Caja abierta.",
    errorMessage: "No se pudo abrir la caja.",
    onSuccess: () => onOpenChangeAction(false),
  });

  const onSubmit = handleSubmit((values) => {
    if (differs && !values.opening_difference_reason) {
      setError("opening_difference_reason", {
        message: "Indica por qué abres con otro monto.",
      });
      return;
    }
    return submit(values);
  });

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-md"
      title="Abrir caja"
      description="Registra el monto inicial en efectivo con el que arranca el turno."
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
            {isSubmitting ? "Abriendo…" : "Abrir caja"}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={onSubmit}
        className="flex flex-col gap-4"
        noValidate
      >
        <TextField
          {...bind("opening_balance")}
          label="Monto de apertura"
          type="number"
          step="0.01"
          min="0"
          placeholder="1000.00"
          hint={
            lastClosing.data
              ? `En el último cierre quedaron S/ ${lastClosing.data.remaining_balance.toFixed(2)}${
                  lastClosing.data.closed_at
                    ? ` (${formatDateTime(lastClosing.data.closed_at)})`
                    : ""
                }${
                  lastClosing.data.handed_over_amount > 0
                    ? ` y se entregaron S/ ${lastClosing.data.handed_over_amount.toFixed(2)}`
                    : ""
                }. Cuenta el efectivo y cámbialo si es distinto.`
              : "Cuenta el efectivo que hay en caja."
          }
          autoFocus
        />
        {differs ? (
          <TextField
            {...bind("opening_difference_reason")}
            label="¿Por qué abres con otro monto?"
            placeholder="El jefe retiró el dinero en la noche…"
          />
        ) : null}
        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Apertura sede principal…"
        />
      </form>
    </AppDialog>
  );
}
