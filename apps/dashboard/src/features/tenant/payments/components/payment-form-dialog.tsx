"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  AsyncCombobox,
  DateField,
  Field,
  TextField,
  TextareaField,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { useCreatePayment, useMembershipOptions } from "../lib/payments.hooks";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  formatSoles,
} from "../lib/payments.constants";
import {
  PAYMENT_FORM_FIELDS,
  leavesBalance,
  paymentFormDefaults,
  paymentFormSchema,
  toCreatePaymentInput,
  type PaymentForm,
} from "../lib/payments.schema";
import type { PaymentRow } from "../lib/payments.types";
import { BalanceDueDateField } from "./balance-due-date-field";

const FORM_ID = "payment-form";

/**
 * Membresía ya elegida al abrir el diálogo (p. ej. "Renovar y cobrar" desde
 * Membresías). Sin ella, el usuario la busca en el combobox.
 */
export interface PaymentPreselectedMembership {
  id: number;
  /** Nombre del socio. */
  label: string;
  /** Plan, como texto secundario. */
  hint?: string;
  /** Precio del plan (`"80.00"`); precarga y bloquea el monto. */
  amount: string;
}

const PAYMENT_METHOD_OPTIONS: ComboboxOption[] = PAYMENT_METHODS.map(
  (method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  }),
);

/**
 * Diálogo de registro manual de pago (`payments.create_manual`). Solo alta:
 * el backend no deja editar montos ni método una vez creado el cobro — los
 * abonos siguientes van por `AddInstallmentDialog` y las notas se corrigen
 * con `PaymentNotesDialog`. Controlado por el padre.
 */
export function PaymentFormDialog({
  open,
  membership = null,
  onOpenChangeAction,
}: {
  open: boolean;
  membership?: PaymentPreselectedMembership | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const createPayment = useCreatePayment();
  // Solo membresías cobrables (activas o pendientes) y sin un pago vigente.
  const membershipOptions = useMembershipOptions(open, { without_payment: 1, payable: 1 });

  const form = useForm<PaymentForm>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: paymentFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = form;
  const bind = useFieldBinder(form, "payment");
  // Bloqueado solo si la membresía elegida trae precio; si no, se digita a mano.
  const [membershipId, amount, amountPaid] = useWatch({
    control,
    name: ["membership_id", "amount", "amount_paid"],
  });
  const amountLocked = Boolean(membershipId) && Boolean(amount);

  useEffect(() => {
    if (!open) return;
    reset(
      membership
        ? {
            ...paymentFormDefaults,
            membership_id: String(membership.id),
            amount: membership.amount,
            amount_paid: membership.amount,
          }
        : paymentFormDefaults,
    );
  }, [open, membership, reset]);

  // La preseleccionada puede no venir en la 1ª página del combobox.
  const selectedMembershipOption: ComboboxOption | null = membership
    ? {
        value: String(membership.id),
        label: membership.label,
        hint: membership.hint,
        data: { amount: membership.amount },
      }
    : null;

  const onSubmit = handleSubmit(
    useResourceFormSubmit<PaymentForm, PaymentRow>({
      form,
      fields: PAYMENT_FORM_FIELDS,
      submit: (values) =>
        createPayment.mutateAsync(toCreatePaymentInput(values)),
      successMessage: () => "Pago registrado.",
      errorMessage: "No se pudo registrar el pago.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title="Registrar pago"
      description="Registra un cobro manual (efectivo, transferencia, Yape, Plin o POS) sobre una membresía."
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
            {isSubmitting ? "Registrando…" : "Registrar pago"}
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
        <Field
          label="Membresía"
          htmlFor="payment-membership"
          error={errors.membership_id?.message}
        >
          <Controller
            control={control}
            name="membership_id"
            render={({ field }) => (
              <AsyncCombobox
                id="payment-membership"
                value={field.value}
                onValueChange={(value, option) => {
                  field.onChange(value);
                  // El monto del cobro es el precio del plan: se precarga y se bloquea.
                  const planAmount = option.data?.amount ?? "";
                  setValue("amount", planAmount, {
                    shouldValidate: isSubmitted,
                  });
                  setValue("amount_paid", planAmount, {
                    shouldValidate: isSubmitted,
                  });
                }}
                source={membershipOptions}
                selectedOption={selectedMembershipOption}
                placeholder="Selecciona una membresía"
                searchPlaceholder="Buscar por socio…"
                emptyText="Sin membresías."
                aria-invalid={errors.membership_id ? true : undefined}
              />
            )}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <TextField
            {...bind("amount")}
            label="Monto"
            hint="Precio del plan de la membresía."
            type="number"
            step="0.01"
            min="0.01"
            placeholder="150.00"
            readOnly={amountLocked}
          />
          <TextField
            {...bind("amount_paid")}
            label="Monto pagado"
            hint="Puede pagar una parte: la membresía se activa igual."
            type="number"
            step="0.01"
            min="0.01"
            placeholder="150.00"
          />
        </div>

        {leavesBalance(amountPaid, amount) ? (
          <BalanceDueDateField
            form={form}
            idPrefix="payment"
            hint={`Quedan ${formatSoles(Number(amount) - Number(amountPaid))}. Se avisará al marcar su asistencia.`}
          />
        ) : null}

        <Field
          label="Método de pago"
          htmlFor="payment-method"
          error={errors.payment_method?.message}
        >
          <Controller
            control={control}
            name="payment_method"
            render={({ field }) => (
              <Combobox
                id="payment-method"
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
          idPrefix="payment"
          label="Fecha de pago"
          hint="Opcional. Si se deja vacío, se usa la fecha y hora actual."
          toDate={new Date()}
        />

        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Observaciones del cobro…"
        />
      </form>
    </AppDialog>
  );
}
