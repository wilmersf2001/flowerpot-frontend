"use client";

import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  DateField,
  Field,
  TextareaField,
  formatDate,
  formatDateTime,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import {
  FOLLOW_UP_CHANNELS,
  FOLLOW_UP_CHANNEL_LABELS,
  FOLLOW_UP_CLOSING_OUTCOMES,
  FOLLOW_UP_OUTCOMES,
  FOLLOW_UP_OUTCOME_LABELS,
} from "../lib/memberships.constants";
import {
  useCreateFollowUp,
  useMembershipFollowUps,
} from "../lib/memberships.hooks";
import type {
  ExpiringMembershipRow,
  FollowUpChannel,
  FollowUpOutcome,
  MembershipFollowUp,
} from "../lib/memberships.types";
import { expiryLabel, telHref, whatsappHref } from "./expiring-contact";

const FORM_ID = "membership-follow-up-form";

const CHANNEL_OPTIONS: ComboboxOption[] = FOLLOW_UP_CHANNELS.map((channel) => ({
  value: channel,
  label: FOLLOW_UP_CHANNEL_LABELS[channel],
}));
const OUTCOME_OPTIONS: ComboboxOption[] = FOLLOW_UP_OUTCOMES.map((outcome) => ({
  value: outcome,
  label: FOLLOW_UP_OUTCOME_LABELS[outcome],
}));

const followUpSchema = z.object({
  channel: z.string().min(1, "Indica cómo lo contactaste."),
  outcome: z.string().min(1, "Indica el resultado."),
  next_contact_at: z.string(),
  note: z.string().max(1000, "Máximo 1000 caracteres."),
});
type FollowUpForm = z.infer<typeof followUpSchema>;

const DEFAULTS: FollowUpForm = {
  channel: "whatsapp",
  outcome: "",
  next_contact_at: "",
  note: "",
};

/**
 * Registrar un contacto con el socio que está por vencer: atajos para
 * escribirle o llamarlo, el resultado y, si quedó pendiente, cuándo volver
 * a contactarlo. Abajo, el historial de contactos de esta membresía.
 */
export function MembershipFollowUpDialog({
  membership,
  onOpenChangeAction,
}: {
  membership: ExpiringMembershipRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const createFollowUp = useCreateFollowUp();
  const history = useMembershipFollowUps(membership?.id ?? null);

  const form = useForm<FollowUpForm>({
    resolver: zodResolver(followUpSchema),
    defaultValues: DEFAULTS,
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "membership-follow-up");
  const outcome = useWatch({ control, name: "outcome" });
  const closes = FOLLOW_UP_CLOSING_OUTCOMES.includes(outcome);

  useEffect(() => {
    if (membership) reset(DEFAULTS);
  }, [membership, reset]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<FollowUpForm, MembershipFollowUp>({
      form,
      fields: ["channel", "outcome", "next_contact_at", "note"],
      submit: (values) =>
        createFollowUp.mutateAsync({
          id: membership!.id,
          input: {
            channel: values.channel as FollowUpChannel,
            outcome: values.outcome as FollowUpOutcome,
            next_contact_at: closes ? null : values.next_contact_at || null,
            note: values.note.trim() || null,
          },
        }),
      successMessage: () => "Contacto registrado.",
      errorMessage: "No se pudo registrar el contacto.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  const wa = membership ? whatsappHref(membership) : null;
  const tel = membership ? telHref(membership.member_phone) : null;

  return (
    <AppDialog
      open={membership !== null}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title={`Seguimiento de ${membership?.member_name ?? ""}`}
      description={
        membership
          ? `${membership.plan_name} · ${expiryLabel(membership.days_left)} (${formatDate(membership.ends_at)})`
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
            Cerrar
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Registrar contacto"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          {wa ? (
            <Button asChild size="sm" variant="outline">
              <a href={wa} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" />
                WhatsApp
              </a>
            </Button>
          ) : null}
          {tel ? (
            <Button asChild size="sm" variant="outline">
              <a href={tel}>
                <Phone className="size-4" />
                {membership?.member_phone}
              </a>
            </Button>
          ) : null}
          {membership?.member_email ? (
            <Button asChild size="sm" variant="outline">
              <a href={`mailto:${membership.member_email}`}>
                <Mail className="size-4" />
                Correo
              </a>
            </Button>
          ) : null}
          {!wa && !tel && !membership?.member_email ? (
            <p className="text-sm text-muted-foreground">
              El socio no tiene teléfono ni correo registrados.
            </p>
          ) : null}
        </div>

        <form
          id={FORM_ID}
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Canal"
              htmlFor="membership-follow-up-channel"
              error={errors.channel?.message}
            >
              <Controller
                control={control}
                name="channel"
                render={({ field }) => (
                  <Combobox
                    id="membership-follow-up-channel"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={CHANNEL_OPTIONS}
                  />
                )}
              />
            </Field>
            <Field
              label="Resultado"
              htmlFor="membership-follow-up-outcome"
              error={errors.outcome?.message}
            >
              <Controller
                control={control}
                name="outcome"
                render={({ field }) => (
                  <Combobox
                    id="membership-follow-up-outcome"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={OUTCOME_OPTIONS}
                    placeholder="Elige…"
                  />
                )}
              />
            </Field>
          </div>

          {closes ? null : (
            <DateField
              form={form}
              name="next_contact_at"
              idPrefix="membership-follow-up"
              label="Volver a contactar el"
              hint="Opcional. Aparecerá en «Toca llamar» ese día."
              fromDate={new Date()}
            />
          )}

          <TextareaField
            {...bind("note")}
            label="Nota"
            hint="Opcional. Ej.: pidió precio del plan trimestral."
          />
        </form>

        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-medium">Contactos anteriores</h4>
          {history.isPending ? (
            <p className="text-sm text-muted-foreground">Cargando…</p>
          ) : (history.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aún no se le ha contactado.
            </p>
          ) : (
            <ol className="flex flex-col gap-2">
              {history.data!.map((item) => (
                <li key={item.id} className="rounded-lg border p-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">
                      {FOLLOW_UP_OUTCOME_LABELS[item.outcome] ?? item.outcome}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {FOLLOW_UP_CHANNEL_LABELS[item.channel] ?? item.channel} ·{" "}
                      {formatDateTime(item.contacted_at, {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                      {item.user_name ? ` · ${item.user_name}` : ""}
                    </span>
                  </div>
                  {item.note ? (
                    <p className="mt-1 text-muted-foreground">{item.note}</p>
                  ) : null}
                  {item.next_contact_at ? (
                    <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                      Volver a contactar el {formatDate(item.next_contact_at)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </AppDialog>
  );
}
