import type { Metadata } from "next";
import { JsonLd, PlansPage } from "@/features/marketing";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Planes y precios",
  description:
    "Planes de Flowerpot según tus sedes y socios, promociones vigentes y tabla comparativa de lo que incluye cada uno.",
  alternates: { canonical: "/planes" },
  openGraph: {
    title: "Planes y precios | Flowerpot",
    description: "Precios claros, sin letra chica.",
    url: "/planes",
    // Definir `openGraph` reemplaza el del layout: hay que repetir la imagen.
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Planes y precios | Flowerpot",
    description: "Precios claros, sin letra chica.",
    images: ["/opengraph-image"],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Planes", path: "/planes" },
        ])}
      />
      <PlansPage />
    </>
  );
}
