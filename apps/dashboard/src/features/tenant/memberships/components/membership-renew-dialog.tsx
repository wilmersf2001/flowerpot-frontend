"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarRange, TriangleAlert } from "lucide-react";
import { Button } from "@repo/ui/button";
import type { ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  AsyncCombobox,
  Field,
  MultiCombobox,
  TextareaField,
  formatDate,
  formatMoney,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { localDateOffset } from "@/features/_shared/format";
import { useHasPermission } from "@/features/tenant/auth";
import { useBranchCatalogOptions } from "@/features/tenant/branches";
import { useMemberBalances } from "@/features/tenant/payments/lib/payments.hooks";
import { dueDateLabel } from "@/features/tenant/payments/lib/payment-balance";
import { CHARGE_PERMISSION } from "../lib/membership-charge";
import {
  useMembershipPlanOptions,
  useRenewMembership,
} from "../lib/memberships.hooks";
import type {
  MembershipRow,
  RenewMembershipInput,
} from "../lib/memberships.types";

const FORM_ID = "membership-renew-form";

const renewFormSchema = z.object({
  /** Vacío = repetir el plan actual. */
  membership_plan_id: z.string(),
  branches: z.array(z.string()),
  notes: z.string().max(500, "Máximo 500 caracteres."),
});
type RenewForm = z.infer<typeof renewFormSchema>;

const renewFormDefaults: RenewForm = {
  membership_plan_id: "",
  branches: [],
  notes: "",
};

const RENEW_FORM_FIELDS = ["membership_plan_id", "branches", "notes"] as const;

/** Suma días a una fecha `YYYY-MM-DD` (en UTC, sin saltos por zona horaria). */
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Misma regla que `Membership::renewalStartsAt` en el backend: el día
 * siguiente al fin si sigue vigente, u hoy si ya venció. Solo es una vista
 * previa: la fecha real la decide el servidor.
 */
function renewalStart(endsAt: string): string {
  const next = addDays(endsAt, 1);
  const today = localDateOffset(0);
  return next < today ? today : next;
}

/**
 * Renovación de membresía (`POST /memberships/{id}/renew`). Solo confirma:
 * el socio es el mismo, el plan viene preseleccionado y la vigencia se
 * calcula sola. "Renovar y cobrar" abre después el registro del pago.
 */
export function MembershipRenewDialog({
  membership,
  onOpenChangeAction,
  onRenewedAction,
}: {
  /** Membresía a renovar. `null` = diálogo cerrado. */
  membership: MembershipRow | null;
  onOpenChangeAction: (open: boolean) => void;
  /** Tras renovar. `charge` = el usuario eligió "Renovar y cobrar". */
  onRenewedAction?: (renewal: MembershipRow, charge: boolean) => void;
}) {
  const open = membership !== null;
  const renewMembership = useRenewMembership();
  const canCharge = useHasPermission()(CHARGE_PERMISSION);
  const planOptions = useMembershipPlanOptions(open, { is_active: "1" });
  const branchOptions = useBranchCatalogOptions(open);
  // Aún debe de la membresía anterior: se avisa, pero no impide renovar.
  const debts = useMemberBalances(membership?.member_id ?? null).data?.data ?? [];

  // Datos del plan elegido en el combobox (duración, sedes). null = el actual.
  const [pickedPlan, setPickedPlan] = useState<ComboboxOption | null>(null);
  // Qué botón envió el formulario: los dos usan el mismo submit.
  const chargeAfter = useRef(true);

  const currentPlanOption: ComboboxOption | null = membership
    ? {
        value: String(membership.membership_plan_id ?? ""),
        label: membership.plan_name,
        hint: membership.plan_price_formatted || undefined,
      }
    : null;

  const form = useForm<RenewForm>({
    resolver: zodResolver(renewFormSchema),
    defaultValues: renewFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "membership-renew");
  const planId = useWatch({ control, name: "membership_plan_id" });

  useEffect(() => {
    if (open) reset(renewFormDefaults);
  }, [open, reset]);

  // El plan elegido se olvida al cerrar, para que la próxima apertura empiece limpia.
  function handleOpenChange(next: boolean) {
    if (!next) setPickedPlan(null);
    onOpenChangeAction(next);
  }

  // ¿Cambia de plan? Solo entonces puede hacer falta elegir sedes de nuevo.
  const changesPlan =
    !!planId && planId !== String(membership?.membership_plan_id ?? "");
  const needsBranches =
    changesPlan && pickedPlan?.data?.branch_access === "limited";
  const maxBranches = Number(pickedPlan?.data?.max_branches) || null;

  const duration = changesPlan
    ? Number(pickedPlan?.data?.duration_days) || null
    : (membership?.plan_duration_days ?? null);
  const startsAt = membership ? renewalStart(membership.ends_at) : null;
  const endsAt =
    startsAt && duration ? addDays(startsAt, Math.max(1, duration) - 1) : null;
  const queued = startsAt !== null && startsAt > localDateOffset(0);

  const submit = useResourceFormSubmit<RenewForm, MembershipRow>({
    form,
    fields: [...RENEW_FORM_FIELDS],
    submit: (values) => {
      const input: RenewMembershipInput = {
        notes: values.notes.trim() || null,
      };
      if (changesPlan) input.membership_plan_id = Number(values.membership_plan_id);
      if (needsBranches) input.branches = values.branches.map(Number);
      return renewMembership.mutateAsync({ id: membership!.id, input });
    },
    successMessage: () =>
      `Membresía de ${membership?.member_name || "el socio"} renovada.`,
    errorMessage: "No se pudo renovar la membresía.",
    onSuccess: (renewal) => {
      handleOpenChange(false);
      onRenewedAction?.(renewal, chargeAfter.current);
    },
  });

  const onSubmit = handleSubmit((values) => {
    if (
      needsBranches &&
      (values.branches.length < 1 ||
        (maxBranches !== null && values.branches.length > maxBranches))
    ) {
      setError("branches", {
        message: `Elige entre 1 y ${maxBranches ?? 1} sede(s) para este plan.`,
      });
      return;
    }
    return submit(values);
  });

  return (
    <AppDialog
      open={open}
      onOpenChange={handleOpenChange}
      className="max-w-lg"
      title="Renovar membresía"
      description={
        membership
          ? `${membership.member_name || membership.member_id} · ${membership.plan_name}`
          : undefined
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant={canCharge ? "outline" : "default"}
            disabled={isSubmitting || !membership}
            onClick={() => (chargeAfter.current = false)}
          >
            Solo renovar
          </Button>
          {canCharge ? (
            <Button
              type="submit"
              form={FORM_ID}
              disabled={isSubmitting || !membership}
              onClick={() => (chargeAfter.current = true)}
            >
              {isSubmitting ? "Renovando…" : "Renovar y cobrar"}
            </Button>
          ) : null}
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={onSubmit}
        className="flex flex-col gap-4"
        noValidate
      >
        {debts.map((debt) => (
          <div
            key={debt.id}
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            Aún debe {formatMoney(debt.balance_due)} de {debt.membership_plan_name}:{" "}
            {dueDateLabel(debt.balance_due_date)}.
          </div>
        ))}

        {/* Vista previa de la vigencia: lo que más pregunta el socio. */}
        <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-3 text-sm">
          <CalendarRange className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-col gap-0.5">
            <span className="font-medium tabular-nums">
              {startsAt ? formatDate(startsAt) : "—"} –{" "}
              {endsAt ? formatDate(endsAt) : "según el plan"}
            </span>
            <span className="text-muted-foreground">
              {queued
                ? `Empieza sola cuando termine la actual (${formatDate(membership?.ends_at)}).`
                : "La membresía actual ya venció: la nueva empieza hoy."}{" "}
              Queda pendiente hasta registrar su primer pago.
            </span>
          </div>
        </div>

        <Field
          label="Plan"
          htmlFor="membership-renew-plan"
          error={errors.membership_plan_id?.message}
          hint="Por defecto se repite el plan actual. Cámbialo si el socio quiere otro."
        >
          <Controller
            control={control}
            name="membership_plan_id"
            render={({ field }) => (
              <AsyncCombobox
                id="membership-renew-plan"
                value={field.value || String(membership?.membership_plan_id ?? "")}
                onValueChange={(value, option) => {
                  field.onChange(value);
                  setPickedPlan(option);
                  setValue("branches", []);
                }}
                source={planOptions}
                selectedOption={currentPlanOption}
                placeholder="Mismo plan actual"
                searchPlaceholder="Buscar plan…"
                emptyText="Sin planes activos."
                aria-invalid={errors.membership_plan_id ? true : undefined}
              />
            )}
          />
        </Field>

        {needsBranches ? (
          <Field
            label="Sedes"
            htmlFor="membership-renew-branches"
            error={errors.branches?.message}
            hint={
              maxBranches
                ? `Este plan permite elegir hasta ${maxBranches} sede${maxBranches === 1 ? "" : "s"}.`
                : undefined
            }
          >
            <Controller
              control={control}
              name="branches"
              render={({ field }) => (
                <MultiCombobox
                  id="membership-renew-branches"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={branchOptions.options}
                  placeholder="Selecciona las sedes…"
                  aria-invalid={errors.branches ? true : undefined}
                />
              )}
            />
          </Field>
        ) : null}

        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Acuerdo, promoción, observaciones…"
        />
      </form>
    </AppDialog>
  );
}
