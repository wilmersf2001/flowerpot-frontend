"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiError } from "@repo/api-client";
import { ArrowRight, CalendarX, Snowflake, TriangleAlert } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { toast } from "@repo/ui/toast";
import {
  AppDialog,
  ConfirmDialog,
  DateField,
  Field,
  TextareaField,
  formatDate,
  toLocalDate,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import {
  useFreezeMembership,
  useFreezePreview,
  useUnfreezeMembership,
} from "../lib/memberships.hooks";
import {
  MEMBERSHIP_FREEZE_REASONS,
  MEMBERSHIP_FREEZE_REASON_LABELS,
} from "../lib/memberships.constants";
import type {
  MembershipFreezeReason,
  MembershipRow,
} from "../lib/memberships.types";

const FORM_ID = "membership-freeze-form";

const REASON_OPTIONS: ComboboxOption[] = [
  { value: "", label: "Selecciona un motivo" },
  ...MEMBERSHIP_FREEZE_REASONS.map((reason) => ({
    value: reason,
    label: MEMBERSHIP_FREEZE_REASON_LABELS[reason],
  })),
];

const freezeFormSchema = z
  .object({
    resumes_on: z.string().min(1, "Indica la fecha de regreso."),
    reason: z.enum(["", ...MEMBERSHIP_FREEZE_REASONS]),
    notes: z.string().max(500, "Máximo 500 caracteres."),
  })
  .refine((form) => form.reason !== "", {
    path: ["reason"],
    message: "Selecciona el motivo.",
  });
type FreezeForm = z.infer<typeof freezeFormSchema>;

const freezeFormDefaults: FreezeForm = { resumes_on: "", reason: "", notes: "" };
const FREEZE_FORM_FIELDS = ["resumes_on", "reason", "notes"] as const;

const days = (n: number) => `${n} día${n === 1 ? "" : "s"}`;

/** `YYYY-MM-DD` -> `Date` local, desplazada `offset` días. */
function dateFrom(value: string, offset = 0): Date {
  const date = toLocalDate(value);
  date.setDate(date.getDate() + offset);
  return date;
}

function errorText(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "No se pudo calcular el congelamiento.";
}

/**
 * Congelar membresía (`POST /memberships/{id}/freeze`). El servidor calcula
 * desde cuándo cuenta, el nuevo vencimiento y qué reservas se cancelan; aquí
 * solo se muestra para confirmar con el socio delante.
 */
export function MembershipFreezeDialog({
  membership,
  onOpenChangeAction,
}: {
  /** Membresía a congelar. `null` = diálogo cerrado. */
  membership: MembershipRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const open = membership !== null;
  const freezeMembership = useFreezeMembership();

  const form = useForm<FreezeForm>({
    resolver: zodResolver(freezeFormSchema),
    defaultValues: freezeFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "membership-freeze");
  const resumesOn = useWatch({ control, name: "resumes_on" });

  useEffect(() => {
    if (open) reset(freezeFormDefaults);
  }, [open, reset]);

  // Sin fecha: desde cuándo cuenta y hasta cuándo puede regresar. Con fecha: el efecto.
  const base = useFreezePreview(membership?.id ?? null);
  const effect = useFreezePreview(
    resumesOn ? (membership?.id ?? null) : null,
    resumesOn,
  );
  const info = base.data;
  const result = effect.data;
  const ready = !!result?.new_ends_at && !effect.isFetching;

  const submit = useResourceFormSubmit<FreezeForm, MembershipRow>({
    form,
    fields: [...FREEZE_FORM_FIELDS],
    submit: (values) =>
      freezeMembership.mutateAsync({
        id: membership!.id,
        input: {
          resumes_on: values.resumes_on,
          reason: values.reason as MembershipFreezeReason,
          notes: values.notes.trim() || null,
        },
      }),
    successMessage: (values) =>
      `Membresía congelada hasta el ${formatDate(values.resumes_on)}.`,
    errorMessage: "No se pudo congelar la membresía.",
    onSuccess: () => onOpenChangeAction(false),
  });

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title="Congelar membresía"
      description={
        membership
          ? `${membership.member_name || membership.member_id} · ${membership.plan_name}. No podrá entrar durante la pausa y recupera esos días al final.`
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
            disabled={isSubmitting || !info || (!!resumesOn && !ready)}
          >
            {isSubmitting
              ? "Congelando…"
              : result?.days
                ? `Congelar ${days(result.days)}`
                : "Congelar"}
          </Button>
        </>
      }
    >
      {base.isError ? (
        <Notice>{errorText(base.error)}</Notice>
      ) : (
        <form
          id={FORM_ID}
          onSubmit={handleSubmit(submit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <DateField
            form={form}
            name="resumes_on"
            idPrefix="membership-freeze"
            label="Fecha de regreso"
            placeholder="Día en que vuelve a entrar"
            disabled={!info}
            fromDate={info ? dateFrom(info.starts_on, 1) : undefined}
            toDate={info ? dateFrom(info.max_resumes_on) : undefined}
            hint={
              info
                ? `Cuenta desde el ${formatDate(info.starts_on)}. Le quedan ${days(info.available_days)} de ${info.max_days}: puede regresar hasta el ${formatDate(info.max_resumes_on)}.`
                : "Calculando los días disponibles…"
            }
          />

          {effect.isError ? <Notice>{errorText(effect.error)}</Notice> : null}

          {result?.new_ends_at ? (
            <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-3 text-sm">
              <div className="flex items-start gap-3">
                <Snowflake className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-foreground">Nuevo vencimiento</span>
                  <span className="flex flex-wrap items-center gap-1.5 font-medium tabular-nums">
                    {formatDate(result.current_ends_at)}
                    <ArrowRight className="size-3.5" aria-label="pasa a" />
                    {formatDate(result.new_ends_at)}
                  </span>
                  {result.queued.map((next) => (
                    <span key={next.id} className="text-muted-foreground">
                      {next.plan_name}, que está en cola, empezará el{" "}
                      {formatDate(next.new_starts_at)}.
                    </span>
                  ))}
                </div>
              </div>
              {result.reservations.length > 0 ? (
                <div className="flex items-start gap-3 text-amber-700 dark:text-amber-400">
                  <CalendarX className="mt-0.5 size-4 shrink-0" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium">
                      Se cancelarán estas reservas de clases:
                    </span>
                    <ul>
                      {result.reservations.map((item) => (
                        <li key={item.id}>
                          {item.class_name ?? "Clase"} · {formatDate(item.date)},{" "}
                          {item.start_time}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <Field
            label="Motivo"
            htmlFor="membership-freeze-reason"
            error={errors.reason?.message}
          >
            <Controller
              control={control}
              name="reason"
              render={({ field }) => (
                <Combobox
                  id="membership-freeze-reason"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={REASON_OPTIONS}
                  aria-invalid={errors.reason ? true : undefined}
                />
              )}
            />
          </Field>

          <TextareaField
            {...bind("notes")}
            label="Notas"
            hint="Opcional."
            placeholder="Certificado médico, fechas de viaje…"
          />
        </form>
      )}
    </AppDialog>
  );
}

/** Reactivar antes de la fecha prevista (`POST /memberships/{id}/unfreeze`). */
export function MembershipUnfreezeDialog({
  membership,
  onOpenChangeAction,
}: {
  /** Membresía a reactivar. `null` = diálogo cerrado. */
  membership: MembershipRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const unfreeze = useUnfreezeMembership();
  const resumesOn = membership?.freeze?.current?.resumes_on;

  async function confirm() {
    if (!membership) return;
    try {
      const active = await unfreeze.mutateAsync(membership.id);
      toast.success(
        `Membresía reactivada. Vence el ${formatDate(active.ends_at)}.`,
      );
      onOpenChangeAction(false);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "No se pudo reactivar la membresía.",
      );
    }
  }

  return (
    <ConfirmDialog
      open={membership !== null}
      onOpenChange={onOpenChangeAction}
      title="Reactivar membresía"
      description={
        membership
          ? `${membership.member_name || membership.member_id} podrá entrar desde hoy${
              resumesOn ? `, antes del ${formatDate(resumesOn)} previsto` : ""
            }. El vencimiento se ajusta a los días que estuvo congelada. Las reservas de clases canceladas no se recuperan.`
          : undefined
      }
      confirmLabel="Reactivar hoy"
      cancelLabel="Volver"
      loading={unfreeze.isPending}
      onConfirm={() => void confirm()}
    />
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      {children}
    </div>
  );
}
