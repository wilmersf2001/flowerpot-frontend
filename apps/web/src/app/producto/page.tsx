import type { Metadata } from "next";
import { JsonLd, ProductPage } from "@/features/marketing";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Funciones del software para gimnasios",
  description:
    "Socios y membresías, control de acceso, cobros y caja, asistencia y aforo, reportes y multi-sede: todo lo que Flowerpot hace por tu gimnasio.",
  alternates: { canonical: "/producto" },
  openGraph: {
    title: "Funciones del software para gimnasios | Flowerpot",
    description: "Todo lo que hace mover tu gimnasio, en un solo panel.",
    url: "/producto",
    // Definir `openGraph` reemplaza el del layout: hay que repetir la imagen.
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Funciones del software para gimnasios | Flowerpot",
    description: "Todo lo que hace mover tu gimnasio, en un solo panel.",
    images: ["/opengraph-image"],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Producto", path: "/producto" },
        ])}
      />
      <ProductPage />
    </>
  );
}
