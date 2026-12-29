"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@repo/api-client";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { Input } from "@repo/ui/input";
import { toast } from "@repo/ui/toast";
import { AppDialog, Field } from "@/features/_shared";
import { useReceivePurchaseOrder } from "../lib/purchase-orders.hooks";
import type {
  PurchaseOrderDocumentType,
  PurchaseOrderRow,
} from "../lib/purchase-orders.types";

export const DOCUMENT_TYPE_LABEL: Record<PurchaseOrderDocumentType, string> = {
  factura: "Factura",
  boleta: "Boleta",
  guia: "Guía de remisión",
  otro: "Otro",
};

const DOCUMENT_TYPE_OPTIONS: ComboboxOption[] = Object.entries(
  DOCUMENT_TYPE_LABEL,
).map(([value, label]) => ({ value, label }));

/**
 * Recibir una orden (`PATCH .../receive`). Pide el comprobante del proveedor
 * (tipo y número, ej. `FV54-0002833`): la orden la genera el gimnasio, pero la
 * factura recién llega con la mercadería. Es irreversible desde la API: sube el
 * stock y actualiza el costo de los productos.
 */
export function ReceivePurchaseOrderDialog({
  order,
  onOpenChangeAction,
}: {
  order: PurchaseOrderRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const receiveOrder = useReceivePurchaseOrder();
  const [documentType, setDocumentType] =
    useState<PurchaseOrderDocumentType>("factura");
  const [documentNumber, setDocumentNumber] = useState("");
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (order) {
      setDocumentType("factura");
      setDocumentNumber("");
      setError(undefined);
    }
  }, [order]);

  async function onConfirm() {
    if (!order) return;
    const number = documentNumber.trim();
    if (!number) {
      setError("Ingresa el número del comprobante.");
      return;
    }
    try {
      await receiveOrder.mutateAsync({
        id: order.id,
        input: { document_type: documentType, document_number: number },
      });
      toast.success("Orden de compra recibida. El stock ya se actualizó.");
      onOpenChangeAction(false);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "No se pudo recibir la orden.";
      // Errores del comprobante (p. ej. número repetido) van junto al campo.
      if (err instanceof ApiError && err.status === 422) setError(message);
      else toast.error(message);
    }
  }

  return (
    <AppDialog
      open={order !== null}
      onOpenChange={onOpenChangeAction}
      title="Recibir orden de compra"
      description="Se sumará la cantidad de cada línea al stock de la sede y se actualizará el costo de los productos. No hay recepción parcial ni forma de deshacerlo después."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChangeAction(false)}
            disabled={receiveOrder.isPending}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={receiveOrder.isPending}
          >
            {receiveOrder.isPending ? "Procesando…" : "Recibir"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Tipo de comprobante" htmlFor="receive-document-type">
          <Combobox
            id="receive-document-type"
            value={documentType}
            onValueChange={(value) =>
              setDocumentType(value as PurchaseOrderDocumentType)
            }
            options={DOCUMENT_TYPE_OPTIONS}
          />
        </Field>
        <Field
          label="Número del comprobante"
          htmlFor="receive-document-number"
          hint="Tal como figura en el documento del proveedor."
          error={error}
        >
          <Input
            id="receive-document-number"
            value={documentNumber}
            onChange={(event) => {
              setDocumentNumber(event.target.value);
              setError(undefined);
            }}
            placeholder="FV54-0002833"
            maxLength={50}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
          />
        </Field>
      </div>
    </AppDialog>
  );
}
