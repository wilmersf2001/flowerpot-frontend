"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, Mail, Send, TriangleAlert, X } from "lucide-react";
import { ApiError } from "@repo/api-client";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { Input } from "@repo/ui/input";
import { Switch } from "@repo/ui/switch";
import { toast } from "@repo/ui/toast";
import {
  AppDialog,
  Field,
  ResourceHeader,
  SettingsSection,
  formatDateTime,
  useResourceFormSubmit,
} from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import {
  useAlertPreview,
  useNotificationSettings,
  useSendTestAlert,
  useUpdateNotificationSettings,
} from "./lib/notification-settings.hooks";
import type { NotificationSettings } from "./lib/notification-settings.types";

const EDIT_PERMISSION = "settings.edit_general";

const DAYS_OPTIONS: ComboboxOption[] = [1, 2, 3, 5, 7, 10, 15, 30].map((d) => ({
  value: String(d),
  label: d === 1 ? "1 día antes" : `${d} días antes`,
}));

const EXPIRED_OPTIONS: ComboboxOption[] = [
  { value: "0", label: "No incluir vencidas" },
  ...[1, 3, 7, 15, 30].map((d) => ({
    value: String(d),
    label: d === 1 ? "Vencidas ayer" : `Vencidas hasta hace ${d} días`,
  })),
];

/** De 06:00 a 21:30, cada media hora (hora de Lima). */
const TIME_OPTIONS: ComboboxOption[] = Array.from({ length: 32 }, (_, i) => {
  const hour = String(6 + Math.floor(i / 2)).padStart(2, "0");
  const value = `${hour}:${i % 2 === 0 ? "00" : "30"}`;
  return { value, label: value };
});

const emailSchema = z.string().trim().email();

const formSchema = z
  .object({
    expiring_alert_enabled: z.boolean(),
    expiring_alert_emails: z.array(z.string()),
    expiring_alert_days: z.string(),
    expiring_alert_expired_days: z.string(),
    expiring_alert_time: z.string(),
    expiring_alert_skip_empty: z.boolean(),
  })
  .refine(
    (v) => !v.expiring_alert_enabled || v.expiring_alert_emails.length > 0,
    {
      path: ["expiring_alert_emails"],
      message: "Agrega al menos un correo para activar el aviso.",
    },
  );
type AlertsForm = z.infer<typeof formSchema>;

function toForm(s: NotificationSettings): AlertsForm {
  return {
    expiring_alert_enabled: s.expiring_alert_enabled,
    expiring_alert_emails: s.expiring_alert_emails,
    expiring_alert_days: String(s.expiring_alert_days),
    expiring_alert_expired_days: String(s.expiring_alert_expired_days),
    expiring_alert_time: s.expiring_alert_time,
    expiring_alert_skip_empty: s.expiring_alert_skip_empty,
  };
}

const LAST_STATUS_LABELS: Record<string, string> = {
  sent: "Enviado",
  skipped: "No se envió: nadie por vencer",
  failed: "Falló el envío",
};

/**
 * Configuración › Notificaciones: a qué correos de la empresa llega cada día
 * la lista de socios por vencer, con cuánta anticipación y a qué hora.
 */
export function NotificationSettingsPage() {
  const settings = useNotificationSettings();
  const hasPermission = useHasPermission();
  const canEdit = hasPermission(EDIT_PERMISSION);

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Notificaciones"
        description="Correos de la empresa que reciben avisos automáticos para hacer seguimiento a los socios."
      />

      {settings.isPending ? (
        <div
          className="h-72 animate-pulse rounded-xl border bg-muted/40"
          aria-busy="true"
        />
      ) : settings.isError ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          No se pudo cargar la configuración.{" "}
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => settings.refetch()}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <ExpiringAlertForm settings={settings.data} canEdit={canEdit} />
      )}
    </div>
  );
}

function ExpiringAlertForm({
  settings,
  canEdit,
}: {
  settings: NotificationSettings;
  canEdit: boolean;
}) {
  const update = useUpdateNotificationSettings();
  const sendTest = useSendTestAlert();
  const [draftEmail, setDraftEmail] = useState("");
  const [previewing, setPreviewing] = useState(false);

  const form = useForm<AlertsForm>({
    resolver: zodResolver(formSchema),
    defaultValues: toForm(settings),
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const [enabled, emails] = useWatch({
    control,
    name: ["expiring_alert_enabled", "expiring_alert_emails"],
  });

  // Tras guardar, lo guardado pasa a ser el estado "limpio" del formulario.
  useEffect(() => {
    reset(toForm(settings));
  }, [settings, reset]);

  function addEmail() {
    const value = draftEmail.trim().toLowerCase();
    if (!value) return;
    if (!emailSchema.safeParse(value).success) {
      setError("expiring_alert_emails", {
        message: `"${value}" no es un correo válido.`,
      });
      return;
    }
    if (emails.includes(value)) {
      setDraftEmail("");
      return;
    }
    if (emails.length >= settings.max_emails) {
      setError("expiring_alert_emails", {
        message: `Máximo ${settings.max_emails} correos.`,
      });
      return;
    }
    clearErrors("expiring_alert_emails");
    setValue("expiring_alert_emails", [...emails, value], {
      shouldDirty: true,
    });
    setDraftEmail("");
  }

  function removeEmail(email: string) {
    setValue(
      "expiring_alert_emails",
      emails.filter((e) => e !== email),
      { shouldDirty: true },
    );
  }

  const onSubmit = handleSubmit(
    useResourceFormSubmit<AlertsForm, NotificationSettings>({
      form,
      fields: [
        "expiring_alert_enabled",
        "expiring_alert_emails",
        "expiring_alert_days",
        "expiring_alert_expired_days",
        "expiring_alert_time",
        "expiring_alert_skip_empty",
      ],
      submit: (values) =>
        update.mutateAsync({
          expiring_alert_enabled: values.expiring_alert_enabled,
          expiring_alert_emails: values.expiring_alert_emails,
          expiring_alert_days: Number(values.expiring_alert_days),
          expiring_alert_expired_days: Number(
            values.expiring_alert_expired_days,
          ),
          expiring_alert_time: values.expiring_alert_time,
          expiring_alert_skip_empty: values.expiring_alert_skip_empty,
        }),
      successMessage: () => "Notificaciones guardadas.",
      errorMessage: "No se pudo guardar la configuración.",
      onSuccess: () => undefined,
    }),
  );

  function handleSendTest() {
    sendTest.mutate(undefined, {
      onSuccess: (result) =>
        toast.success(
          `Correo de prueba enviado a ${result.recipients.join(", ")} (${result.count} socio(s) en la lista).`,
        ),
      onError: (err) =>
        toast.error(
          err instanceof ApiError
            ? err.message
            : "No se pudo enviar la prueba.",
        ),
    });
  }

  const savedEmails = settings.expiring_alert_emails;

  return (
    <>
      <SettingsSection
        title="Aviso diario de membresías por vencer"
        description="Cada día llega un correo con los socios cuya membresía vence pronto (o venció hace poco sin renovar), para llamarlos a tiempo."
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
          <label className="flex items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="text-sm font-medium">
                Enviar el aviso diario
              </span>
              <span className="text-sm text-muted-foreground">
                {enabled ? "Activado." : "Desactivado: no se envía nada."}
              </span>
            </span>
            <Controller
              control={control}
              name="expiring_alert_enabled"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={!canEdit}
                  aria-label="Enviar el aviso diario"
                />
              )}
            />
          </label>

          <Field
            label="Correos que reciben el aviso"
            htmlFor="alerts-email"
            error={errors.expiring_alert_emails?.message}
            hint={`Hasta ${settings.max_emails}. Por ejemplo, el correo de recepción y el del dueño.`}
          >
            <div className="flex flex-col gap-2">
              {emails.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {emails.map((email) => (
                    <li
                      key={email}
                      className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 py-1 pl-3 pr-1.5 text-sm"
                    >
                      <Mail className="size-3.5 text-muted-foreground" />
                      {email}
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() => removeEmail(email)}
                          className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label={`Quitar ${email}`}
                        >
                          <X className="size-3.5" />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {canEdit ? (
                <div className="flex gap-2">
                  <Input
                    id="alerts-email"
                    type="email"
                    value={draftEmail}
                    placeholder="recepcion@migimnasio.pe"
                    onChange={(e) => setDraftEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addEmail();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addEmail}>
                    Agregar
                  </Button>
                </div>
              ) : null}
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Avisar con" htmlFor="alerts-days">
              <Controller
                control={control}
                name="expiring_alert_days"
                render={({ field }) => (
                  <Combobox
                    id="alerts-days"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={DAYS_OPTIONS}
                    disabled={!canEdit}
                  />
                )}
              />
            </Field>
            <Field label="Incluir también" htmlFor="alerts-expired">
              <Controller
                control={control}
                name="expiring_alert_expired_days"
                render={({ field }) => (
                  <Combobox
                    id="alerts-expired"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={EXPIRED_OPTIONS}
                    disabled={!canEdit}
                  />
                )}
              />
            </Field>
            <Field
              label="Hora de envío"
              htmlFor="alerts-time"
              hint="Hora de Lima."
            >
              <Controller
                control={control}
                name="expiring_alert_time"
                render={({ field }) => (
                  <Combobox
                    id="alerts-time"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={TIME_OPTIONS}
                    disabled={!canEdit}
                  />
                )}
              />
            </Field>
          </div>

          <label className="flex items-start justify-between gap-4">
            <span className="flex flex-col">
              <span className="text-sm font-medium">
                No enviar si no hay nadie
              </span>
              <span className="text-sm text-muted-foreground">
                Evita correos vacíos los días sin vencimientos.
              </span>
            </span>
            <Controller
              control={control}
              name="expiring_alert_skip_empty"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={!canEdit}
                  aria-label="No enviar si no hay nadie"
                />
              )}
            />
          </label>

          {canEdit ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
              {isDirty ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => reset(toForm(settings))}
                  disabled={isSubmitting}
                >
                  Descartar
                </Button>
              ) : null}
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? "Guardando…" : "Guardar"}
              </Button>
            </div>
          ) : null}
        </form>
      </SettingsSection>

      <SettingsSection
        title="Prueba y último envío"
        description="Comprueba que el correo llega y cómo se ve antes de activarlo."
      >
        <div className="flex flex-col gap-4 text-sm">
          {settings.mailer === "log" ? (
            <div className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-100">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <p>
                El servidor tiene el correo en modo de pruebas (<code>log</code>
                ): los mensajes se guardan en el registro del servidor y no
                llegan a las bandejas. Hay que configurar un servicio de correo
                (SMTP) para que salgan de verdad.
              </p>
            </div>
          ) : null}

          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">
                Último envío automático
              </dt>
              <dd>
                {settings.expiring_alert_last_sent_at
                  ? `${formatDateTime(settings.expiring_alert_last_sent_at, { dateStyle: "medium", timeStyle: "short" })} · ${LAST_STATUS_LABELS[settings.expiring_alert_last_status ?? ""] ?? "—"}`
                  : "Aún no se ha enviado."}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                Destinatarios guardados
              </dt>
              <dd>{savedEmails.length ? savedEmails.join(", ") : "Ninguno"}</dd>
            </div>
          </dl>
          {settings.expiring_alert_last_status === "failed" &&
          settings.expiring_alert_last_error ? (
            <p className="text-red-600 dark:text-red-400">
              Error: {settings.expiring_alert_last_error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewing(true)}
            >
              <Eye className="size-4" />
              Ver cómo llega
            </Button>
            {canEdit ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleSendTest}
                disabled={
                  sendTest.isPending || savedEmails.length === 0 || isDirty
                }
                title={isDirty ? "Guarda los cambios primero" : undefined}
              >
                <Send className="size-4" />
                {sendTest.isPending ? "Enviando…" : "Enviar prueba ahora"}
              </Button>
            ) : null}
          </div>
          {canEdit && savedEmails.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Guarda al menos un correo para enviar la prueba.
            </p>
          ) : null}
        </div>
      </SettingsSection>

      <AlertPreviewDialog
        open={previewing}
        onOpenChangeAction={setPreviewing}
      />
    </>
  );
}

/** El correo tal como llegaría hoy, en un iframe aislado (sin scripts). */
function AlertPreviewDialog({
  open,
  onOpenChangeAction,
}: {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const preview = useAlertPreview(open);

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-3xl"
      title="Vista previa del aviso"
      description="Con los socios que vencen hoy según la configuración guardada."
    >
      {preview.isPending ? (
        <div className="h-[60vh] animate-pulse rounded-lg bg-muted/40" />
      ) : preview.isError ? (
        <p className="text-sm text-destructive">
          No se pudo generar la vista previa.
        </p>
      ) : (
        <iframe
          title="Vista previa del correo"
          srcDoc={preview.data}
          sandbox=""
          className="h-[60vh] w-full rounded-lg border bg-white"
        />
      )}
    </AppDialog>
  );
}
