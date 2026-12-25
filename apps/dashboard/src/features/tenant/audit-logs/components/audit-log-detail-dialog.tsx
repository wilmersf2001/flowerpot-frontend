"use client";

import { AppDialog, EM_DASH, formatDateTime } from "@/features/_shared";
import type { AuditLogRow } from "../lib/audit-logs.types";

/** Detalle de una acción: quién, cuándo, desde dónde y qué cambió (antes → después). */
export function AuditLogDetailDialog({
  log,
  onOpenChangeAction,
}: {
  log: AuditLogRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  return (
    <AppDialog
      open={log !== null}
      onOpenChange={onOpenChangeAction}
      title="Detalle de la actividad"
      description={log?.description ?? undefined}
      className="max-w-2xl"
    >
      {log ? (
        <div className="flex flex-col gap-5 overflow-y-auto text-sm">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-muted-foreground">Fecha y hora</dt>
            <dd>{formatDateTime(log.created_at, { dateStyle: "long", timeStyle: "medium" })}</dd>
            <dt className="text-muted-foreground">Usuario</dt>
            <dd>
              {log.user.name}
              {log.user.email ? <span className="text-muted-foreground"> · {log.user.email}</span> : null}
            </dd>
            <dt className="text-muted-foreground">Sede</dt>
            <dd>{log.branch?.name ?? EM_DASH}</dd>
            <dt className="text-muted-foreground">Módulo</dt>
            <dd>{log.module_label}</dd>
            <dt className="text-muted-foreground">Dirección IP</dt>
            <dd className="tabular-nums">{log.ip_address ?? EM_DASH}</dd>
            <dt className="text-muted-foreground">Navegador</dt>
            <dd className="break-all text-muted-foreground">{log.user_agent ?? EM_DASH}</dd>
          </dl>

          {log.changes.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h3 className="font-medium">{log.action === "updated" ? "Qué cambió" : "Datos registrados"}</h3>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left">
                  <thead className="bg-muted/50 text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">Campo</th>
                      {log.action === "updated" ? <th className="px-3 py-2 font-medium">Antes</th> : null}
                      <th className="px-3 py-2 font-medium">{log.action === "updated" ? "Después" : "Valor"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.changes.map((change) => (
                      <tr key={change.field} className="border-t align-top">
                        <td className="px-3 py-2 text-muted-foreground">{change.label}</td>
                        {log.action === "updated" ? (
                          <td className="break-words px-3 py-2">{change.from ?? EM_DASH}</td>
                        ) : null}
                        <td className="break-words px-3 py-2">{change.to ?? EM_DASH}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </AppDialog>
  );
}
