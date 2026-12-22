"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Banknote, CreditCard } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { cn } from "@repo/ui/lib/utils";
import {
  AppDialog,
  Field,
  TextField,
  TextareaField,
  formatDate,
  formatMoney,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  paymentMethodLabel,
} from "@/features/tenant/payments/lib/payments.constants";
import { useCancelMembership } from "../lib/memberships.hooks";
import {
  MEMBERSHIP_CANCELLATION_REASONS,
  MEMBERSHIP_CANCELLATION_REASON_LABELS,
} from "../lib/memberships.constants";
import type { MembershipRow } from "../lib/memberships.types";

const FORM_ID = "membership-cancel-form";

/** Permiso para devolver dinero (mismo que el reembolso en Pagos). */
const REFUND_PERMISSION = "payments.process_refund";

const REASON_OPTIONS: ComboboxOption[] = [
  { value: "", label: "Selecciona un motivo" },
  ...MEMBERSHIP_CANCELLATION_REASONS.map((reason) => ({
    value: reason,
    label: MEMBERSHIP_CANCELLATION_REASON_LABELS[reason],
  })),
];

/** Canales por donde se devuelve a mano (`PaymentRefund::MANUAL_METHODS`). */
const REFUND_METHOD_OPTIONS: ComboboxOption[] = PAYMENT_METHODS.map(
  (method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  }),
);

/** Por defecto, el canal con el que pagó (si es uno manual); si no, efectivo. */
function defaultRefundMethod(methods: string[] | undefined): string {
  const first = methods?.[0];
  return first && (PAYMENT_METHODS as readonly string[]).includes(first)
    ? first
    : "cash";
}

const cancelFormSchema = z
  .object({
    cancellation_reason: z.enum(["", ...MEMBERSHIP_CANCELLATION_REASONS]),
    refund: z.boolean(),
    refund_method: z.string(),
    reference_code: z.string().max(100, "Máximo 100 caracteres."),
    notes: z.string().max(500, "Máximo 500 caracteres."),
  })
  .refine((form) => form.cancellation_reason !== "", {
    path: ["cancellation_reason"],
    message: "Selecciona el motivo de la cancelación.",
  });
type CancelForm = z.infer<typeof cancelFormSchema>;

const CANCEL_FORM_FIELDS = [
  "cancellation_reason",
  "refund",
  "refund_method",
  "reference_code",
  "notes",
] as const;

/**
 * Cancelar membresía (`POST /memberships/{id}/cancel`). Si la membresía tiene
 * un pago, pregunta en el mismo paso si se devuelve el dinero; así no depende
 * de que alguien se acuerde de reembolsar después en Pagos.
 */
export function MembershipCancelDialog({
  membership,
  onOpenChangeAction,
  onCancelledAction,
}: {
  /** Membresía a cancelar. `null` = diálogo cerrado. */
  membership: MembershipRow | null;
  onOpenChangeAction: (open: boolean) => void;
  onCancelledAction?: () => void;
}) {
  const open = membership !== null;
  const cancelMembership = useCancelMembership();
  const hasPermission = useHasPermission();

  const payment = membership?.payment ?? null;
  const canRefund = !!payment?.refundable && hasPermission(REFUND_PERMISSION);
  const isCulqi = payment?.gateway === "culqi";
  const isPartial = !!payment && payment.amount_paid < payment.amount;

  const form = useForm<CancelForm>({
    resolver: zodResolver(cancelFormSchema),
    defaultValues: {
      cancellation_reason: "",
      refund: false,
      refund_method: "cash",
      reference_code: "",
      notes: "",
    },
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "membership-cancel");
  const [refund, refundMethod] = useWatch({
    control,
    name: ["refund", "refund_method"],
  });

  useEffect(() => {
    if (open) {
      reset({
        cancellation_reason: "",
        refund: false,
        refund_method: defaultRefundMethod(payment?.methods),
        reference_code: "",
        notes: "",
      });
    }
  }, [open, payment, reset]);

  const submit = useResourceFormSubmit<CancelForm, MembershipRow>({
    form,
    fields: [...CANCEL_FORM_FIELDS],
    submit: (values) =>
      cancelMembership.mutateAsync({
        id: membership!.id,
        input: {
          cancellation_reason: values.cancellation_reason as Exclude<
            CancelForm["cancellation_reason"],
            ""
          >,
          refund: canRefund && values.refund,
          refund_method:
            canRefund && values.refund && !isCulqi
              ? values.refund_method
              : null,
          reference_code:
            canRefund && values.refund && !isCulqi
              ? values.reference_code.trim() || null
              : null,
          notes: values.notes.trim() || null,
        },
      }),
    successMessage: (values) =>
      canRefund && values.refund
        ? `Membresía cancelada y ${formatMoney(payment?.amount_paid)} devueltos.`
        : "Membresía cancelada.",
    errorMessage: "No se pudo cancelar la membresía.",
    onSuccess: () => {
      onOpenChangeAction(false);
      onCancelledAction?.();
    },
  });

  const onSubmit = handleSubmit((values) => {
    const needsReference =
      canRefund && values.refund && !isCulqi && values.refund_method !== "cash";
    if (needsReference && !values.reference_code.trim()) {
      setError("reference_code", {
        message: "Ingresa el número de operación de la devolución.",
      });
      return;
    }
    return submit(values);
  });

  const confirmLabel =
    canRefund && refund
      ? `Cancelar y devolver ${formatMoney(payment?.amount_paid)}`
      : "Cancelar membresía";

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title="Cancelar membresía"
      description={
        membership
          ? `${membership.member_name || membership.member_id} · ${membership.plan_name}. El socio pierde el acceso. No se puede deshacer.`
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
            disabled={isSubmitting || !membership}
          >
            {isSubmitting ? "Cancelando…" : confirmLabel}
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
          label="¿Por qué cancela?"
          htmlFor="membership-cancel-reason"
          error={errors.cancellation_reason?.message}
        >
          <Controller
            control={control}
            name="cancellation_reason"
            render={({ field }) => (
              <Combobox
                id="membership-cancel-reason"
                value={field.value}
                onValueChange={field.onChange}
                options={REASON_OPTIONS}
                aria-invalid={errors.cancellation_reason ? true : undefined}
              />
            )}
          />
        </Field>

        {payment && payment.status !== "refunded" ? (
          <div className="flex flex-col gap-3 rounded-xl border p-3">
            <div className="flex items-start gap-3 text-sm">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">
                  {isPartial
                    ? `Abonó ${formatMoney(payment.amount_paid)} de ${formatMoney(payment.amount)}`
                    : `Pagó ${formatMoney(payment.amount_paid)}`}
                  {payment.methods.length
                    ? ` con ${payment.methods.map(paymentMethodLabel).join(", ")}`
                    : ""}
                  {payment.paid_at ? ` el ${formatDate(payment.paid_at)}` : ""}
                </span>
                {!payment.refundable ? (
                  <span className="text-muted-foreground">
                    Este pago no se puede devolver desde aquí.
                  </span>
                ) : !canRefund ? (
                  <span className="text-muted-foreground">
                    No tienes permiso para devolver dinero. Si corresponde, pide
                    a un encargado que lo reembolse en Pagos.
                  </span>
                ) : null}
              </div>
            </div>

            {canRefund ? (
              <>
                <div
                  role="radiogroup"
                  aria-label="¿Se le devuelve el dinero?"
                  className="grid grid-cols-2 gap-2"
                >
                  <RefundChoice
                    selected={!refund}
                    onSelect={() => setValue("refund", false)}
                    title="No devolver"
                    subtitle="Solo cancelar"
                  />
                  <RefundChoice
                    selected={refund}
                    onSelect={() => setValue("refund", true)}
                    title="Devolver todo"
                    subtitle={formatMoney(payment.amount_paid)}
                  />
                </div>

                {refund ? (
                  isCulqi ? (
                    <p className="flex items-center gap-2 rounded-lg bg-muted/50 p-2.5 text-sm text-muted-foreground">
                      <CreditCard className="size-4 shrink-0" />
                      Se devolverá automáticamente a la tarjeta (Culqi).
                    </p>
                  ) : (
                    <>
                      <Field
                        label="¿Por dónde devuelves el dinero?"
                        htmlFor="membership-cancel-refund-method"
                        error={errors.refund_method?.message}
                        hint={
                          refundMethod === "cash"
                            ? "Sale del efectivo de la caja abierta."
                            : "Se registra como salida de ese canal; el efectivo de caja no cambia."
                        }
                      >
                        <Controller
                          control={control}
                          name="refund_method"
                          render={({ field }) => (
                            <Combobox
                              id="membership-cancel-refund-method"
                              value={field.value}
                              onValueChange={field.onChange}
                              options={REFUND_METHOD_OPTIONS}
                            />
                          )}
                        />
                      </Field>
                      {refundMethod !== "cash" ? (
                        <TextField
                          {...bind("reference_code")}
                          label="Nº de operación"
                          placeholder="OP-123456"
                        />
                      ) : null}
                    </>
                  )
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}

        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Detalle de la baja o de la devolución…"
        />
      </form>
    </AppDialog>
  );
}

function RefundChoice({
  selected,
  onSelect,
  title,
  subtitle,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-2 rounded-lg border p-2.5 text-left text-sm transition-colors",
        selected
          ? "border-primary bg-primary/5 ring-1 ring-primary"
          : "hover:bg-muted/50",
      )}
    >
      <Banknote
        className={cn(
          "size-4 shrink-0",
          selected ? "text-primary" : "text-muted-foreground",
        )}
      />
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {subtitle}
        </span>
      </span>
    </button>
  );
}
