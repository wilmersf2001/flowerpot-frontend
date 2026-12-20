"use client";

import { Banknote, Smartphone } from "lucide-react";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { Tabs, TabsList, TabsTrigger } from "@repo/ui/tabs";
import {
  CASH_PAYMENT_METHODS,
  cashPaymentMethodLabel,
  formatSoles,
} from "../lib/cash-register.constants";
import type {
  CashMovementListParams,
  CashPaymentMethod,
  CashRegisterSummary,
} from "../lib/cash-register.types";

/** Efectivo = caja (lo que se cuenta al cerrar). Digital = el resto. */
export type CashChannel = "cash" | "digital";

/** Canales digitales, para afinar dentro de la pestaña "Digital". */
export const DIGITAL_METHOD_OPTIONS: ComboboxOption[] = [
  { value: "", label: "Todos los digitales" },
  ...CASH_PAYMENT_METHODS.filter((m) => m !== "cash").map((method) => ({
    value: method,
    label: cashPaymentMethodLabel(method),
  })),
];

/** Filtros de la API según la pestaña (y el canal digital elegido). */
export function channelParams(
  channel: CashChannel,
  method: string,
): Pick<CashMovementListParams, "payment_method"> & { channel: CashChannel } {
  return {
    channel,
    payment_method:
      channel === "digital" && method
        ? (method as CashPaymentMethod)
        : undefined,
  };
}

/**
 * Pestañas "Efectivo (caja)" / "Digital" sobre la tabla de movimientos. El
 * cajero ve primero solo lo que cuenta en caja; lo digital (Yape, Plin,
 * transferencias…) queda a un clic, con su neto para conciliar con las apps.
 */
export function CashChannelTabs({
  channel,
  method,
  summary,
  onChannelChangeAction,
  onMethodChangeAction,
}: {
  channel: CashChannel;
  method: string;
  summary: CashRegisterSummary | undefined;
  onChannelChangeAction: (channel: CashChannel) => void;
  onMethodChangeAction: (method: string) => void;
}) {
  const rows = summary?.by_method ?? [];
  const cashNet = rows
    .filter((r) => r.is_physical)
    .reduce((sum, r) => sum + r.net, 0);
  const digitalNet = rows
    .filter((r) => !r.is_physical)
    .reduce((sum, r) => sum + r.net, 0);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs
        value={channel}
        onValueChange={(value) => onChannelChangeAction(value as CashChannel)}
      >
        <TabsList>
          <TabsTrigger value="cash" className="gap-1.5">
            <Banknote className="size-4" />
            Efectivo (caja)
            {summary ? (
              <span className="text-xs tabular-nums opacity-70">
                {formatSoles(cashNet)}
              </span>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="digital" className="gap-1.5">
            <Smartphone className="size-4" />
            Digital
            {summary ? (
              <span className="text-xs tabular-nums opacity-70">
                {formatSoles(digitalNet)}
              </span>
            ) : null}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {channel === "digital" ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-muted-foreground">
            No afecta caja: concílialo con tus apps y el banco.
          </span>
          <Combobox
            className="w-52"
            value={method}
            onValueChange={onMethodChangeAction}
            options={DIGITAL_METHOD_OPTIONS}
            placeholder="Canal"
          />
        </div>
      ) : (
        <span className="text-xs text-muted-foreground">
          Lo que debe haber físicamente en caja.
        </span>
      )}
    </div>
  );
}
