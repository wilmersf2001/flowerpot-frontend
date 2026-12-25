import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/lib/utils";

/** Botón "Ver más →" que lleva de una sección de la home a su página propia. */
export function MoreLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      className={cn("group rounded-lg", className)}
      asChild
    >
      <Link href={href}>
        {children}
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </Button>
  );
}
