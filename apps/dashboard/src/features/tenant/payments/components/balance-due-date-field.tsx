"use client";

import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";
import { Button } from "@repo/ui/button";
import { DateField, toLocalDate } from "@/features/_shared";
import { localDateOffset } from "@/features/_shared/format";
import { dueDateShortcuts } from "../lib/payment-balance";

/** Tope que acepta la API: un año. */
const MAX_DAYS = 365;

/**
 * Fecha en la que el socio pagará el resto, con atajos para lo que suele
 * decir ("en la quincena", "a fin de mes").
 */
export function BalanceDueDateField<
  T extends FieldValues & { balance_due_date: string },
>({
  form,
  idPrefix,
  label = "¿Cuándo paga el resto?",
  hint,
}: {
  form: UseFormReturn<T>;
  idPrefix: string;
  label?: string;
  hint?: string;
}) {
  const name = "balance_due_date" as Path<T>;

  return (
    <div className="flex flex-col gap-2">
      <DateField
        form={form}
        name={name}
        idPrefix={idPrefix}
        label={label}
        hint={hint}
        fromDate={toLocalDate(localDateOffset(0))}
        toDate={toLocalDate(localDateOffset(MAX_DAYS))}
      />
      <div className="flex flex-wrap gap-2">
        {dueDateShortcuts().map((shortcut) => (
          <Button
            key={shortcut.label}
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              form.setValue(name, shortcut.date as PathValue<T, Path<T>>, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          >
            {shortcut.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
