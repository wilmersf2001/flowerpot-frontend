import type { Metadata } from "next";
import { JsonLd, HardwarePage } from "@/features/marketing";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Hardware compatible y garantía de instalación",
  description:
    "Biométrico homologado, lectores QR y registro manual en recepción: equipos probados con Flowerpot y reglas de acceso unificadas.",
  alternates: { canonical: "/hardware" },
  openGraph: {
    title: "Hardware compatible y garantía de instalación | Flowerpot",
    description: "Control de acceso probado, no prometido.",
    url: "/hardware",
    // Definir `openGraph` reemplaza el del layout: hay que repetir la imagen.
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hardware compatible y garantía de instalación | Flowerpot",
    description: "Control de acceso probado, no prometido.",
    images: ["/opengraph-image"],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Hardware", path: "/hardware" },
        ])}
      />
      <HardwarePage />
    </>
  );
}
