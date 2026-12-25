"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

/** Código de promoción tipo cupón: un clic lo copia al portapapeles. */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Sin permiso de portapapeles: el código sigue visible para copiarlo a mano.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copiar código ${code}`}
      className={cn(
        "group flex w-full items-center justify-between gap-3 rounded-md border-2 border-dashed px-4 py-2.5 text-left transition-colors",
        copied
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/60 bg-background/60 hover:border-primary hover:bg-primary/10",
      )}
    >
      <span className="font-mono text-lg font-bold tracking-[0.18em]">
        {code}
      </span>
      <span
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          copied ? "" : "text-primary",
        )}
      >
        {copied ? (
          <>
            <Check className="size-4" /> ¡Copiado!
          </>
        ) : (
          <>
            <Copy className="size-4" /> Copiar
          </>
        )}
      </span>
    </button>
  );
}
