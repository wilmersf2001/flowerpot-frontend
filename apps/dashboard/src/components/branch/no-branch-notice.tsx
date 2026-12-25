"use client";

import { Building2 } from "lucide-react";
import { useCurrentUser } from "@/features/tenant/auth";

/**
 * Aviso para quien no tiene ninguna sede asignada: verá todo vacío y no podrá
 * registrar nada hasta que le den acceso.
 */
export function NoBranchNotice() {
  const { data: user } = useCurrentUser();

  if (!user || user.isOwner || user.branches.length > 0) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-xl border bg-muted/50 p-4 text-sm md:mb-6"
    >
      <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="font-medium">No tienes ninguna sede asignada</p>
        <p className="text-muted-foreground">
          Por eso no ves datos. Pide al dueño del gimnasio que te dé acceso a tu sede en Usuarios.
        </p>
      </div>
    </div>
  );
}
