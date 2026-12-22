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
} from "@/features/_shared";
import { TriangleAlert } from "lucide-react";
import {
  useCloseCashRegister,
  useCurrentCashRegisterSummary,
} from "../lib/cash-register.hooks";
import {
  cashPaymentMethodLabel,
  formatSoles,
} from "../lib/cash-register.constants";
import {
  CLOSE_CASH_REGISTER_FORM_FIELDS,
  closeCashRegisterFormDefaults,
  closeCashRegisterFormSchema,
  toCloseCashRegisterInput,
  type CloseCashRegisterForm,
} from "../lib/cash-register.schema";
import type { CashRegisterRow } from "../lib/cash-register.types";

const FORM_ID = "close-cash-register-form";

/**
 * Diálogo de cierre de caja (`POST /cash-register/close`). El backend calcula
 * `difference = closing_amount - current_balance` (sobrante/faltante); el
 * padre pasa la caja abierta a cerrar (o `null` para cerrar el diálogo).
 */
export function CloseCashRegisterDialog({
  register,
  onOpenChangeAction,
}: {
  register: CashRegisterRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const closeCashRegister = useCloseCashRegister();
  const open = register !== null;
  const summary = useCurrentCashRegisterSummary(open);
  const pending = summary.data?.pending_cash_expenses;

  const form = useForm<CloseCashRegisterForm>({
    resolver: zodResolver(closeCashRegisterFormSchema),
    defaultValues: closeCashRegisterFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "close-cash-register");

  const [counted, handedOver] = useWatch({
    control,
    name: ["closing_amount", "handed_over_amount"],
  });
  const remaining = Number(counted) - Number(handedOver);

  useEffect(() => {
    if (open) reset(closeCashRegisterFormDefaults);
  }, [open, reset]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<CloseCashRegisterForm, CashRegisterRow>({
      form,
      fields: CLOSE_CASH_REGISTER_FORM_FIELDS,
      submit: (values) =>
        closeCashRegister.mutateAsync(toCloseCashRegisterInput(values)),
      successMessage: () => "Caja cerrada.",
      errorMessage: "No se pudo cerrar la caja.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-md"
      title="Cerrar caja"
      description={
        register
          ? "Cuenta solo el efectivo de caja. Lo digital (Yape, Plin, transferencias…) no se cuenta aquí."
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
            {isSubmitting ? "Cerrando…" : "Cerrar caja"}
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
        {/* Solo un aviso: un gasto pendiente no descuenta la caja, pero si el
            dinero ya salió de caja el cierre mostraría un faltante. */}
        {pending && pending.count > 0 ? (
          <div
            role="alert"
            className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <p>
              Hay {pending.count} {pending.count === 1 ? "gasto" : "gastos"} en
              efectivo pendiente{pending.count === 1 ? "" : "s"} de aprobar (
              {formatSoles(pending.total)}). Si el dinero ya salió de caja,
              apruébalo antes de cerrar o el cierre mostrará un faltante.
            </p>
          </div>
        ) : null}
        {/* Qué se cuenta y qué se concilia: solo el efectivo va al conteo. */}
        {summary.data ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Efectivo a contar</p>
              <p className="mt-1 text-base font-semibold tabular-nums">
                {formatSoles(summary.data.totals.expected_cash_balance)}
              </p>
              <p className="text-xs text-muted-foreground">
                Apertura + entradas − salidas en efectivo.
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Digital del turno</p>
              <p className="mt-1 text-base font-semibold tabular-nums">
                {formatSoles(
                  summary.data.by_method
                    .filter((row) => !row.is_physical)
                    .reduce((sum, row) => sum + row.net, 0),
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                No se cuenta: concílialo con tus apps.
              </p>
            </div>
            {summary.data.by_method.some((row) => !row.is_physical) ? (
              <ul className="col-span-2 flex flex-col gap-1 rounded-lg bg-muted/40 p-3 text-xs">
                {summary.data.by_method
                  .filter((row) => !row.is_physical)
                  .map((row) => (
                    <li
                      key={row.method}
                      className="flex justify-between tabular-nums"
                    >
                      <span>{cashPaymentMethodLabel(row.method)}</span>
                      <span>
                        +{formatSoles(row.income)}
                        {row.expense
                          ? ` −${formatSoles(row.expense)}`
                          : ""} ={" "}
                        <span className="font-medium">
                          {formatSoles(row.net)}
                        </span>
                      </span>
                    </li>
                  ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        <TextField
          {...bind("closing_amount")}
          label="Conteo físico de efectivo"
          type="number"
          step="0.01"
          min="0"
          placeholder="1065.00"
          autoFocus
        />

        {/* El dinero que se lleva el jefe: si no se anota, mañana "falta". */}
        <div className="flex flex-col gap-3 rounded-xl border p-3">
          <TextField
            {...bind("handed_over_amount")}
            label="¿Cuánto se entrega?"
            type="number"
            step="0.01"
            min="0"
            hint="Dinero que sale de caja hoy, por ejemplo al jefe. 0 si se queda todo."
          />
          {Number(counted) > 0 ? (
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setValue("handed_over_amount", counted, { shouldDirty: true })
                }
              >
                Entregar todo
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setValue("handed_over_amount", "0", { shouldDirty: true })
                }
              >
                Dejar todo en caja
              </Button>
            </div>
          ) : null}
          {Number(handedOver) > 0 ? (
            <TextField
              {...bind("handed_over_to")}
              label="¿A quién?"
              placeholder="Nombre de quien recibe"
            />
          ) : null}
          {counted !== "" && remaining >= 0 ? (
            <p className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Queda en caja para mañana
              </span>
              <span className="font-semibold tabular-nums">
                {formatSoles(remaining)}
              </span>
            </p>
          ) : null}
        </div>

        <TextareaField
          {...bind("notes")}
          label="Notas"
          hint="Opcional."
          placeholder="Cierre sin diferencias…"
        />
      </form>
    </AppDialog>
  );
}
