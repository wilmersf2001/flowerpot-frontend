"use client";

import { CalendarClock, Lock } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { formatDate } from "@/features/_shared";
import { toLocalDate } from "@/features/_shared/format";
import { useCurrentUser } from "@/features/tenant/auth";

/** Con cuántos días de anticipación se avisa que el plan termina. */
const WARN_DAYS = 7;

/** Días de hoy a `date` ("YYYY-MM-DD"); 0 = hoy. */
function daysUntil(date: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((toLocalDate(date).getTime() - today.getTime()) / 86_400_000);
}

/**
 * Aviso de la suscripción del gimnasio. Antes de vencer lo ven solo el dueño y
 * los administradores; ya vencida, todo el equipo, porque les cambia el trabajo.
 */
export function SubscriptionNotice() {
  const { data: user } = useCurrentUser();
  const subscription = user?.subscription;
  if (!user || !subscription) return null;

  const { access, coveredUntil, graceEndsAt, isTrial } = subscription;
  let title: string;
  let detail: string;

  if (access === "read_only") {
    title = "Panel en solo lectura";
    detail = `La suscripción venció el ${formatDate(coveredUntil)}. Puedes consultar tus datos, pero no registrar ni cobrar hasta renovar.`;
  } else if (access === "grace") {
    title = `La suscripción venció el ${formatDate(coveredUntil)}`;
    detail = `Puedes seguir trabajando hasta el ${formatDate(graceEndsAt)}. Después el panel quedará en solo lectura.`;
  } else {
    const days = daysUntil(coveredUntil);
    if (!(user.isOwner || user.role === "admin") || !(days <= WARN_DAYS)) return null;
    const when = days <= 0 ? "hoy" : days === 1 ? "mañana" : `en ${days} días`;
    title = `${isTrial ? "Tu prueba" : "Tu plan"} termina ${when}`;
    detail = `Último día: ${formatDate(coveredUntil)}. Comunícate con nosotros para renovar.`;
  }

  const readOnly = access === "read_only";
  const Icon = readOnly ? Lock : CalendarClock;

  return (
    <div
      role="status"
      className={cn(
        "mb-4 flex items-start gap-3 rounded-xl border p-4 text-sm md:mb-6",
        readOnly
          ? "border-destructive/40 bg-destructive/5"
          : "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-100",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>
        <p className="font-medium">{title}</p>
        <p>{detail}</p>
      </div>
    </div>
  );
}
