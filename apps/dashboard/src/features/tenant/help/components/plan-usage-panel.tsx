"use client";

import { Check, Clock } from "lucide-react";
import { Badge } from "@repo/ui/badge";
import { formatDate, formatMoney } from "@/features/_shared";
import { useHasPermission } from "@/features/tenant/auth";
import { PLAN_USAGE_PERMISSION, usePlanUsage, type PlanFeature } from "../lib/plan-usage";

const UNLIMITED = -1;

function limitLabel(max: number | null | undefined): string {
  return max == null || max === UNLIMITED ? "Sin límite" : String(max);
}

/** Datos reales de "Tu plan": qué incluye, cuánto llevas usado y los demás planes. */
export function PlanUsagePanel() {
  const hasPermission = useHasPermission();
  const usage = usePlanUsage();

  if (!hasPermission(PLAN_USAGE_PERMISSION)) {
    return (
      <p className="rounded-xl border p-4 text-sm text-muted-foreground">
        Los datos del plan contratado los ve el dueño del gimnasio. Abajo tienes qué incluye cada plan.
      </p>
    );
  }
  if (usage.isPending) return <p className="text-sm text-muted-foreground">Cargando tu plan…</p>;
  if (usage.isError || !usage.data) {
    return <p className="rounded-xl border p-4 text-sm text-destructive">No se pudo cargar tu plan. Intenta nuevamente.</p>;
  }

  const { subscription, usage: used, features, plans } = usage.data;
  const expired = subscription?.status === "expired";

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-xl border p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">Plan {subscription?.plan ?? "sin suscripción"}</h2>
          {subscription?.is_trial && !expired ? <Badge tone="info">Prueba gratis</Badge> : null}
          {expired ? <Badge tone="danger">Vencido</Badge> : null}
          {subscription && !expired && !subscription.is_trial ? <Badge tone="success">Activo</Badge> : null}
        </div>
        {subscription ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {expired ? "Venció" : subscription.is_trial ? "Tu prueba termina" : "Vigente hasta"} el{" "}
            {formatDate(subscription.ends_at)}
            {!expired ? ` · ${subscription.days_remaining} día(s) restantes` : ""}
            {!subscription.is_trial ? ` · ${formatMoney(subscription.price, subscription.currency)} al mes` : ""}
          </p>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <UsageBar label="Sedes" used={used.branches.used} max={used.branches.max} />
          <UsageBar label="Socios" used={used.members.used} max={used.members.max} />
        </div>

        {features.length > 0 ? (
          <ul className="mt-4 grid gap-1.5 text-sm sm:grid-cols-2">
            {features.map((feature) => (
              <FeatureItem key={feature.key} feature={feature} />
            ))}
          </ul>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className={`flex flex-col gap-2 rounded-xl border p-4 ${plan.is_current ? "border-primary" : ""}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">{plan.name}</span>
              {plan.is_current ? <Badge tone="success">Tu plan</Badge> : null}
            </div>
            <span className="text-xl font-bold">
              {formatMoney(plan.price, plan.currency)}
              <span className="text-sm font-normal text-muted-foreground"> /mes</span>
            </span>
            {plan.description ? <p className="text-sm text-muted-foreground">{plan.description}</p> : null}
            <ul className="flex flex-col gap-1 text-sm">
              <li>
                <strong>{limitLabel(plan.max_locations)}</strong> {plan.max_locations === 1 ? "sede" : "sedes"}
              </li>
              <li>
                <strong>{limitLabel(plan.max_members)}</strong> socios
              </li>
              {plan.features.map((feature) => (
                <FeatureItem key={feature.key} feature={feature} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function UsageBar({ label, used, max }: { label: string; used: number; max: number | null }) {
  const unlimited = max == null || max === UNLIMITED;
  const percent = unlimited ? 0 : Math.min(100, Math.round((used / Math.max(max, 1)) * 100));
  const tone = percent >= 100 ? "bg-destructive" : percent >= 80 ? "bg-amber-500" : "bg-primary";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {used} de {limitLabel(max)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={`h-full ${tone}`} style={{ width: unlimited ? "4%" : `${percent}%` }} />
      </div>
    </div>
  );
}

function FeatureItem({ feature }: { feature: PlanFeature }) {
  return (
    <li className="flex items-center gap-2">
      {feature.available ? (
        <Check className="size-4 shrink-0 text-primary" />
      ) : (
        <Clock className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className={feature.available ? "" : "text-muted-foreground"}>
        {feature.label}
        {feature.available ? "" : " · Próximamente"}
      </span>
    </li>
  );
}
