"use client";

import { ApiError } from "@repo/api-client";
import { toast } from "@repo/ui/toast";
import { ConfirmDialog } from "@/features/_shared";
import { useDeleteSupplier } from "../lib/suppliers.hooks";
import type { SupplierRow } from "../lib/suppliers.types";

/** Confirmación de borrado. El padre pasa el proveedor a eliminar (o `null` para cerrar). */
export function DeleteSupplierDialog({
  supplier,
  onOpenChangeAction,
}: {
  supplier: SupplierRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const deleteSupplier = useDeleteSupplier();

  async function onConfirm() {
    if (!supplier) return;
    try {
      await deleteSupplier.mutateAsync(supplier.id);
      toast.success(`Proveedor "${supplier.name}" eliminado.`);
      onOpenChangeAction(false);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "No se pudo eliminar el proveedor.";
      toast.error(message);
    }
  }

  return (
    <ConfirmDialog
      open={supplier !== null}
      onOpenChange={onOpenChangeAction}
      title={`Eliminar "${supplier?.name ?? ""}"`}
      description="No se puede eliminar si tiene órdenes de compra pendientes o mantenimientos en curso. Las órdenes recibidas y mantenimientos completados conservan su historial. Si solo quieres dejar de usarlo, desactívalo."
      confirmLabel="Eliminar"
      destructive
      loading={deleteSupplier.isPending}
      onConfirm={onConfirm}
    />
  );
}
