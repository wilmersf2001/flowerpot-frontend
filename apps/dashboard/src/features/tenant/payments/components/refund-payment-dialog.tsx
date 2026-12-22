"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  Field,
  TextField,
  TextareaField,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import {
  MEMBERSHIP_CANCELLATION_REASONS,
  MEMBERSHIP_CANCELLATION_REASON_LABELS,
} from "@/features/tenant/memberships/lib/memberships.constants";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  formatSoles,
} from "../lib/payments.constants";
import { useRefundPayment } from "../lib/payments.hooks";
import type { PaymentMethod, PaymentRow } from "../lib/payments.types";

const FORM_ID = "payment-refund-form";

/** Canales por donde se devuelve a mano (`PaymentRefund::MANUAL_METHODS`). */
const REFUND_METHOD_OPTIONS: ComboboxOption[] = PAYMENT_METHODS.map(
  (method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  }),
);

const REASON_OPTIONS: ComboboxOption[] = [
  { value: "", label: "Sin especificar" },
  ...MEMBERSHIP_CANCELLATION_REASONS.map((reason) => ({
    value: reason,
    label: MEMBERSHIP_CANCELLATION_REASON_LABELS[reason],
  })),
];

const refundFormSchema = z.object({
  refund_method: z.string(),
  reference_code: z.string().max(100, "Máximo 100 caracteres."),
  cancellation_reason: z.string(),
  notes: z.string().max(500, "Máximo 500 caracteres."),
});
type RefundForm = z.infer<typeof refundFormSchema>;

/**
 * Reembolso (`POST /payments/{id}/refund`, `payments.process_refund`). La
 * devolución sale de caja como egreso por el canal elegido, que puede ser
 * distinto al del cobro: el ingreso original no se borra. Cancela la
 * membresía, por eso pide el motivo.
 */
export function RefundPaymentDialog({
  payment,
  onOpenChangeAction,
}: {
  payment: PaymentRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const refundPayment = useRefundPayment();
  const isCulqi = payment?.gateway === "culqi";

  const form = useForm<RefundForm>({
    resolver: zodResolver(refundFormSchema),
    defaultValues: {
      refund_method: "cash",
      reference_code: "",
      cancellation_reason: "",
      notes: "",
    },
  });
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "payment-refund");
  const method = useWatch({ control, name: "refund_method" });

  useEffect(() => {
    if (payment) {
      reset({
        refund_method: "cash",
        reference_code: "",
        cancellation_reason: "",
        notes: "",
      });
    }
  }, [payment, reset]);

  const submit = useResourceFormSubmit<RefundForm, PaymentRow>({
    form,
    fields: ["refund_method", "reference_code", "cancellation_reason", "notes"],
    submit: (values) =>
      refundPayment.mutateAsync({
        id: payment!.id,
        input: {
          refund_method: isCulqi
            ? null
            : (values.refund_method as PaymentMethod),
          reference_code: values.reference_code.trim() || null,
          cancellation_reason: values.cancellation_reason || null,
          notes: values.notes.trim() || null,
        },
      }),
    successMessage: () => "Devolución registrada.",
    errorMessage: "No se pudo procesar la devolución.",
    onSuccess: () => onOpenChangeAction(false),
  });

  const onSubmit = handleSubmit((values) => {
    if (
      !isCulqi &&
      values.refund_method !== "cash" &&
      !values.reference_code.trim()
    ) {
      setError("reference_code", {
        message: "Ingresa el número de operación de la devolución.",
      });
      return;
    }
    return submit(values);
  });

  return (
    <AppDialog
      open={payment !== null}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title={`Reembolsar pago de "${payment?.member_name ?? ""}"`}
      description={
        payment
          ? `Se devolverán ${formatSoles(payment.amount_paid)} y se cancelará la membresía. No se puede deshacer.`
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
            Volver
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="destructive"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Procesando…"
              : `Devolver ${payment ? formatSoles(payment.amount_paid) : ""}`}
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
        {isCulqi ? (
          <p className="flex items-center gap-2 rounded-lg bg-muted/50 p-2.5 text-sm text-muted-foreground">
            <CreditCard className="size-4 shrink-0" />
            Se devolverá automáticamente a la tarjeta (Culqi).
          </p>
        ) : (
          <>
            <Field
              label="¿Por dónde devuelves el dinero?"
              htmlFor="payment-refund-method"
              error={errors.refund_method?.message}
              hint={
                method === "cash"
                  ? "Sale del efectivo de la caja abierta."
                  : "Se registra como salida de ese canal; el efectivo de caja no cambia."
              }
            >
              <Controller
                control={control}
                name="refund_method"
                render={({ field }) => (
                  <Combobox
                    id="payment-refund-method"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={REFUND_METHOD_OPTIONS}
                  />
                )}
              />
            </Field>
            {method !== "cash" ? (
              <TextField
                {...bind("reference_code")}
                label="Nº de operación"
                placeholder="OP-123456"
              />
            ) : null}
          </>
        )}

        <Field
          label="Motivo de la baja"
          htmlFor="payment-refund-reason"
          hint="La membresía se cancela con la devolución."
        >
          <Controller
            control={control}
            name="cancellation_reason"
            render={({ field }) => (
              <Combobox
                id="payment-refund-reason"
                value={field.value}
                onValueChange={field.onChange}
                options={REASON_OPTIONS}
              />
            )}
          />
        </Field>

        <TextareaField {...bind("notes")} label="Notas" hint="Opcional." />
      </form>
    </AppDialog>
  );
}
