"use client";

import { Banknote, Smartphone } from "lucide-react";
import {
  cashPaymentMethodLabel,
  formatSoles,
} from "../lib/cash-register.constants";
import type { CashChannelSummary } from "../lib/cash-register.types";

/**
 * Movimientos por canal: el efectivo es caja; Yape, Plin, transferencia,
 * POS y Culqi son cuentas digitales. Una devolución sale por su propio canal,
 * así que aquí se ve exactamente por dónde entró y salió cada sol.
 */
export function CashChannelsCard({
  rows = [],
  refundsTotal = 0,
  isLoading,
  emptyMessage = "Aún no hay movimientos en este turno.",
  showTotal = false,
}: {
  rows: CashChannelSummary[] | undefined;
  refundsTotal?: number;
  isLoading: boolean;
  emptyMessage?: string;
  showTotal?: boolean;
}) {
  const total = (key: "income" | "expense" | "net") =>
    rows.reduce((sum, row) => sum + row[key], 0);

  return (
    <div className="rounded-xl border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <h3 className="text-sm font-medium">Por canal</h3>
        {refundsTotal > 0 ? (
          <span className="text-xs text-muted-foreground">
            Devoluciones del turno:{" "}
            <span className="font-medium text-red-600 dark:text-red-400">
              {formatSoles(refundsTotal)}
            </span>
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <p className="p-4 text-sm text-muted-foreground">Cargando…</p>
      ) : rows.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-2 text-left font-normal">Canal</th>
                <th className="px-4 py-2 text-right font-normal">Entradas</th>
                <th className="px-4 py-2 text-right font-normal">Salidas</th>
                <th className="px-4 py-2 text-right font-normal">Neto</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const Icon = row.is_physical ? Banknote : Smartphone;
                return (
                  <tr key={row.method} className="border-b last:border-0">
                    <td className="px-4 py-2">
                      <span className="inline-flex items-center gap-2">
                        <Icon className="size-4 text-muted-foreground" />
                        {cashPaymentMethodLabel(row.method)}
                        {row.is_physical ? (
                          <span className="text-xs text-muted-foreground">
                            (caja)
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatSoles(row.income)}
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums text-red-600 dark:text-red-400">
                      {row.expense ? formatSoles(row.expense) : "—"}
                    </td>
                    <td className="px-4 py-2 text-right font-medium tabular-nums">
                      {formatSoles(row.net)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {showTotal ? (
              <tfoot>
                <tr className="border-t font-medium tabular-nums">
                  <td className="px-4 py-2">Total</td>
                  <td className="px-4 py-2 text-right">{formatSoles(total("income"))}</td>
                  <td className="px-4 py-2 text-right">{formatSoles(total("expense"))}</td>
                  <td className="px-4 py-2 text-right">{formatSoles(total("net"))}</td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      )}
    </div>
  );
}
