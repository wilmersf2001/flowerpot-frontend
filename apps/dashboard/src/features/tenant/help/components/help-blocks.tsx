import { AlertTriangle, Info } from "lucide-react";
import type { HelpBlock } from "../lib/help.types";
import { HelpRichText } from "./help-rich-text";

export function HelpBlockView({ block }: { block: HelpBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className="leading-relaxed text-muted-foreground">
          <HelpRichText text={block.text} />
        </p>
      );
    case "steps":
      return (
        <ol className="flex flex-col gap-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <span className="leading-relaxed text-muted-foreground">
                <HelpRichText text={item} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "list":
      return (
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-muted-foreground marker:text-primary">
          {block.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              <HelpRichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "qa":
      return (
        <div className="flex flex-col gap-3">
          {block.items.map((item, i) => (
            <div key={i} className="rounded-lg border p-4">
              <p className="font-medium">
                <HelpRichText text={item.q} />
              </p>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                <HelpRichText text={item.a} />
              </p>
            </div>
          ))}
        </div>
      );
    case "note": {
      const Icon = block.tone === "warning" ? AlertTriangle : Info;
      const tone =
        block.tone === "warning"
          ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
          : "border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-300";
      return (
        <div className={`flex gap-3 rounded-lg border p-3 text-sm ${tone}`}>
          <Icon className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <HelpRichText text={block.text} />
          </p>
        </div>
      );
    }
    case "errors":
      return (
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Mensaje que ves</th>
                <th className="px-3 py-2 font-medium">Qué hacer</th>
              </tr>
            </thead>
            <tbody>
              {block.items.map((item, i) => (
                <tr key={i} className="border-t align-top">
                  <td className="px-3 py-2 font-medium">«{item.message}»</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    <HelpRichText text={item.fix} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
