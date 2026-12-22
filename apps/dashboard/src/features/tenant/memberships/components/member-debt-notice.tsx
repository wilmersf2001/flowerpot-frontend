"use client";

import { useState } from "react";
import { Ban, CircleCheck, CircleDollarSign, TriangleAlert } from "lucide-react";
import { ApiError } from "@repo/api-client";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/lib/utils";
import { toast } from "@repo/ui/toast";
import { formatMoney } from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import { AddInstallmentDialog } from "@/features/tenant/payments/components/add-installment-dialog";
import {
  dueDateLabel,
  isOverdue,
  type BalanceInfo,
} from "@/features/tenant/payments/lib/payment-balance";
import { CHARGE_PERMISSION } from "../lib/membership-charge";
import { membershipsApi } from "../lib/memberships.api";
import type { MemberDebt, MembershipRow } from "../lib/memberships.types";
import { MembershipCancelDialog } from "./membership-cancel-dialog";

const CANCEL_PERMISSION = "memberships.cancel";

/**
 * Aviso al marcar asistencia: el socio entró pero debe parte de su pago.
 * Recepción decide si le cobra el saldo o cancela la membresía.
 */
export function MemberDebtNotice({
  debt,
  className,
}: {
  debt: MemberDebt;
  className?: string;
}) {
  const hasPermission = useHasPermission();
  const [charging, setCharging] = useState(false);
  const [loadingMembership, setLoadingMembership] = useState(false);
  const [cancelling, setCancelling] = useState<MembershipRow | null>(null);
  // Lo que cambió desde aquí: la marcación ya registrada no se vuelve a pedir.
  const [updated, setUpdated] = useState<BalanceInfo | null>(null);
  const [cancelled, setCancelled] = useState(false);

  const current: BalanceInfo = updated ?? debt;
  const settled = cancelled || current.balance_due <= 0;
  const overdue = isOverdue(current.balance_due_date);
  const canCancel =
    hasPermission(CANCEL_PERMISSION) &&
    (debt.membership_status === "active" || debt.membership_status === "pending");

  // La lista de devolución (pago, métodos) viene en el detalle de la membresía.
  async function openCancel() {
    setLoadingMembership(true);
    try {
      setCancelling(await membershipsApi.get(debt.membership_id));
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "No se pudo abrir la membresía.",
      );
    } finally {
      setLoadingMembership(false);
    }
  }

  return (
    <>
      {settled ? (
        <p
          className={cn(
            "flex items-center gap-2 rounded-xl border bg-background p-3 text-sm text-foreground",
            className,
          )}
        >
          <CircleCheck className="size-4 shrink-0 text-emerald-600" />
          {cancelled ? "Membresía cancelada." : "Saldo pagado por completo."}
        </p>
      ) : (
        <div
          role="alert"
          className={cn(
            "flex flex-col gap-3 rounded-xl border border-l-4 bg-background p-3 text-sm text-foreground",
            overdue ? "border-l-destructive" : "border-l-amber-500",
            className,
          )}
        >
          <div className="flex items-start gap-2">
            <TriangleAlert
              className={cn(
                "mt-0.5 size-4 shrink-0",
                overdue ? "text-destructive" : "text-amber-600",
              )}
            />
            <div className="flex flex-col">
              <span className="font-medium">
                Debe {formatMoney(current.balance_due)}:{" "}
                {dueDateLabel(current.balance_due_date)}
              </span>
              {debt.plan_name ? (
                <span className="text-muted-foreground">{debt.plan_name}</span>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 empty:hidden">
            {hasPermission(CHARGE_PERMISSION) ? (
              <Button type="button" size="sm" onClick={() => setCharging(true)}>
                <CircleDollarSign className="size-4" />
                Cobrar saldo
              </Button>
            ) : null}
            {canCancel ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loadingMembership}
                onClick={openCancel}
              >
                <Ban className="size-4" />
                Cancelar membresía
              </Button>
            ) : null}
          </div>
        </div>
      )}

      <AddInstallmentDialog
        payment={charging ? { id: debt.payment_id, ...current } : null}
        onOpenChangeAction={setCharging}
        onSavedAction={(payment) =>
          setUpdated({
            balance_due: payment.balance_due,
            balance_due_date: payment.balance_due_date,
          })
        }
      />
      <MembershipCancelDialog
        membership={cancelling}
        onOpenChangeAction={(open) => {
          if (!open) setCancelling(null);
        }}
        onCancelledAction={() => setCancelled(true)}
      />
    </>
  );
}
