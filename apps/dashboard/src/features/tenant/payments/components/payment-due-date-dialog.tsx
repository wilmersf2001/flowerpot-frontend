"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import {
  AppDialog,
  TextField,
  formatDate,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { dueDateLabel } from "../lib/payment-balance";
import { formatSoles } from "../lib/payments.constants";
import { usePaymentDetail, useReschedulePayment } from "../lib/payments.hooks";
import {
  DUE_DATE_FORM_FIELDS,
  dueDateFormSchema,
  type DueDateForm,
} from "../lib/payments.schema";
import type { PaymentRow } from "../lib/payments.types";
import { BalanceDueDateField } from "./balance-due-date-field";

const FORM_ID = "payment-due-date-form";

/** El socio pidió más plazo: cambia la fecha y muestra lo acordado antes. */
export function PaymentDueDateDialog({
  payment,
  onOpenChangeAction,
}: {
  /** Pago con saldo. `null` = diálogo cerrado. */
  payment: PaymentRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const open = payment !== null;
  const reschedule = useReschedulePayment();
  const detail = usePaymentDetail(payment?.id ?? null);
  const history = detail.data?.due_dates ?? [];

  const form = useForm<DueDateForm>({
    resolver: zodResolver(dueDateFormSchema),
    defaultValues: { balance_due_date: "", note: "" },
  });
  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "payment-due-date");

  useEffect(() => {
    if (open) reset({ balance_due_date: "", note: "" });
  }, [open, reset]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<DueDateForm, PaymentRow>({
      form,
      fields: DUE_DATE_FORM_FIELDS,
      submit: (values) =>
        reschedule.mutateAsync({
          id: payment!.id,
          input: {
            balance_due_date: values.balance_due_date,
            note: values.note || null,
          },
        }),
      successMessage: (values) =>
        `Nueva fecha de pago: ${formatDate(values.balance_due_date)}.`,
      errorMessage: "No se pudo cambiar la fecha.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-md"
      title="Cambiar fecha de pago"
      description={
        payment
          ? `${payment.member_name || payment.member_id} debe ${formatSoles(payment.balance_due)}, ${dueDateLabel(payment.balance_due_date)}.`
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
            {isSubmitting ? "Guardando…" : "Guardar fecha"}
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
        <BalanceDueDateField
          form={form}
          idPrefix="payment-due-date"
          label="Nueva fecha"
        />
        <TextField
          {...bind("note")}
          label="Nota"
          hint="Opcional."
          placeholder="Cobra su sueldo a fin de mes…"
        />
        {history.length > 0 ? (
          <div className="flex flex-col gap-2 rounded-xl border p-3 text-sm">
            <span className="font-medium">Fechas acordadas</span>
            <ul className="flex flex-col gap-1.5 text-muted-foreground">
              {history.map((item, index) => (
                <li key={`${item.created_at}-${index}`}>
                  <span className="tabular-nums text-foreground">
                    {formatDate(item.due_date)}
                  </span>{" "}
                  · acordado el {formatDate(item.created_at)}
                  {item.recorded_by ? ` por ${item.recorded_by}` : ""}
                  {item.note ? ` · ${item.note}` : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </form>
    </AppDialog>
  );
}
