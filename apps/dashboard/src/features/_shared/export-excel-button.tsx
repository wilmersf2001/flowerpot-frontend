"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { apiClient } from "@repo/api-client";
import { Button } from "@repo/ui/button";
import { Combobox } from "@repo/ui/combobox";
import { Input } from "@repo/ui/input";
import { toast } from "@repo/ui/toast";
import { useSelectedBranch } from "@/components/branch";
import { useHasPermission } from "@/features/tenant/auth";
import { AppDialog } from "./app-dialog";
import { Field } from "./form-field";
import { localDateOffset } from "./format";
import { filenameFromDisposition, pdfErrorMessage, saveBlob } from "./pdf";

const ALL = "all";

function startOfMonth(): string {
  return `${localDateOffset(0).slice(0, 8)}01`;
}

/**
 * Botón "Exportar a Excel" de una lista: descarga lo que se ve (búsqueda y
 * filtros que se le pasen) con todas las filas. Quien tiene varias sedes elige
 * entre la sede activa o todas las suyas; con `withDates`, también el periodo.
 */
export function ExportExcelButton({
  path,
  permission,
  title,
  description,
  filters = {},
  withDates = false,
  fallbackName,
}: {
  /** Endpoint relativo al API, p. ej. `/members/export`. */
  path: string;
  permission: string;
  title: string;
  description: string;
  /** Filtros de la pantalla, con las claves del backend (`search`, `status`…). */
  filters?: Record<string, string | undefined>;
  withDates?: boolean;
  fallbackName: string;
}) {
  const hasPermission = useHasPermission();
  const { branches, selectedBranch, selectedBranchId } = useSelectedBranch();
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<string>("");
  const [from, setFrom] = useState(startOfMonth);
  const [to, setTo] = useState(() => localDateOffset(0));
  const [pending, setPending] = useState(false);

  if (!hasPermission(permission)) return null;

  const scopeOptions = [
    { value: selectedBranchId ?? "", label: `Solo ${selectedBranch?.name ?? "la sede activa"}` },
    ...(branches.length > 1 ? [{ value: ALL, label: "Todas mis sedes" }] : []),
  ];
  const chosenScope = scope || selectedBranchId || "";

  async function handleDownload() {
    if (withDates && from && to && from > to) {
      toast.error("La fecha final no puede ser anterior a la inicial.");
      return;
    }
    setPending(true);
    const toastId = toast.loading("Generando el Excel…");
    try {
      const params = Object.fromEntries(
        Object.entries({
          ...filters,
          branch_id: chosenScope === ALL ? undefined : chosenScope,
          from: withDates ? from : undefined,
          to: withDates ? to : undefined,
        }).filter(([, value]) => value !== undefined && value !== ""),
      );
      const response = await apiClient.get<Blob>(path, {
        params,
        responseType: "blob",
        // Una lista grande tarda en armarse.
        timeout: 120_000,
      });
      saveBlob(response.data, filenameFromDisposition(response.headers["content-disposition"]) ?? fallbackName);
      toast.success("Excel descargado.", { id: toastId });
      setOpen(false);
    } catch (err) {
      toast.error(await pdfErrorMessage(err, "No se pudo generar el Excel. Intenta nuevamente."), { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Download className="size-4" />
        Exportar a Excel
      </Button>
      <AppDialog
        open={open}
        onOpenChange={(next) => !pending && setOpen(next)}
        title={title}
        description={description}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              Cancelar
            </Button>
            <Button onClick={() => void handleDownload()} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              {pending ? "Generando…" : "Descargar"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {scopeOptions.length > 1 ? (
            <Field label="Sedes" htmlFor="export-scope">
              <Combobox id="export-scope" value={chosenScope} onValueChange={setScope} options={scopeOptions} />
            </Field>
          ) : null}
          {withDates ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Desde" htmlFor="export-from">
                <Input id="export-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
              </Field>
              <Field label="Hasta" htmlFor="export-to">
                <Input id="export-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
              </Field>
            </div>
          ) : null}
          {filters.search ? (
            <p className="text-sm text-muted-foreground">Se aplica tu búsqueda: «{filters.search}».</p>
          ) : null}
        </div>
      </AppDialog>
    </>
  );
}
