"use client";

import { useState } from "react";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import { Input } from "@repo/ui/input";
import { Field, ResourceHeader, SearchInput, useDebouncedValue, usePagination } from "@/features/_shared";
import { useAuditLogFilters, useAuditLogs } from "./lib/audit-logs.hooks";
import type { AuditLogRow } from "./lib/audit-logs.types";
import { AuditLogTable } from "./components/audit-log-table";
import { AuditLogDetailDialog } from "./components/audit-log-detail-dialog";

function withAll(label: string, options: ComboboxOption[]): ComboboxOption[] {
  return [{ value: "", label }, ...options];
}

/** Registro de actividad: quién hizo qué, cuándo y en qué sede. Se guardan los últimos 3 meses. */
export function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [module, setModule] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewing, setViewing] = useState<AuditLogRow | null>(null);
  const { page, setPage, perPage, setPerPage } = usePagination();
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const options = useAuditLogFilters();
  const logs = useAuditLogs({
    page,
    perPage,
    search: debouncedSearch,
    user_id: userId,
    branch_id: branchId,
    module,
    action,
    from,
    to,
  });
  const meta = logs.data;
  const filtered = Boolean(debouncedSearch || userId || branchId || module || action || from || to);

  // Cualquier cambio de filtro vuelve a la primera página.
  const reset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const users = withAll(
    "Todos los usuarios",
    (options.data?.users ?? []).map((u) => ({ value: String(u.id), label: u.name })),
  );
  const branches = withAll(
    "Todas las sedes",
    (options.data?.branches ?? []).map((b) => ({ value: String(b.id), label: b.name })),
  );
  const modules = withAll("Todos los módulos", options.data?.modules ?? []);
  const actions = withAll("Todas las acciones", options.data?.actions ?? []);

  return (
    <div className="flex flex-col gap-6">
      <ResourceHeader
        title="Registro de actividad"
        description="Quién hizo qué, cuándo y en qué sede. Se guardan los últimos 3 meses."
      />

      <div className="flex flex-wrap items-end gap-3">
        <SearchInput
          value={search}
          onChangeAction={reset(setSearch)}
          placeholder="Buscar en la acción o el usuario…"
        />
        <Combobox value={userId} onValueChange={reset(setUserId)} options={users} className="w-48" placeholder="Usuario" />
        <Combobox value={branchId} onValueChange={reset(setBranchId)} options={branches} className="w-44" placeholder="Sede" />
        <Combobox value={module} onValueChange={reset(setModule)} options={modules} className="w-48" placeholder="Módulo" />
        <Combobox value={action} onValueChange={reset(setAction)} options={actions} className="w-44" placeholder="Acción" />
        <Field label="Desde" htmlFor="activity-from">
          <Input id="activity-from" type="date" value={from} max={to || undefined} onChange={(e) => reset(setFrom)(e.target.value)} />
        </Field>
        <Field label="Hasta" htmlFor="activity-to">
          <Input id="activity-to" type="date" value={to} min={from || undefined} onChange={(e) => reset(setTo)(e.target.value)} />
        </Field>
      </div>

      {logs.isError ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          No se pudo cargar el registro de actividad.{" "}
          <button type="button" className="underline underline-offset-2" onClick={() => logs.refetch()}>
            Reintentar
          </button>
        </div>
      ) : (
        <AuditLogTable
          rows={meta?.data ?? []}
          isLoading={logs.isPending}
          onViewAction={setViewing}
          emptyMessage={filtered ? "Ninguna actividad coincide con el filtro." : "Aún no hay actividad registrada."}
          pagination={{
            page: meta?.current_page ?? page,
            lastPage: meta?.last_page ?? 1,
            total: meta?.total ?? 0,
            from: meta?.from ?? null,
            to: meta?.to ?? null,
            onPageChangeAction: setPage,
            pageSize: perPage,
            onPageSizeChangeAction: setPerPage,
            isFetching: logs.isFetching,
          }}
        />
      )}

      <AuditLogDetailDialog
        log={viewing}
        onOpenChangeAction={(open) => {
          if (!open) setViewing(null);
        }}
      />
    </div>
  );
}
