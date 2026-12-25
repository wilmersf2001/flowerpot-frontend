import type { Metadata } from "next";
import { JsonLd, MembersPage } from "@/features/marketing";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Gimnasios que usan Flowerpot",
  description:
    "Conoce los gimnasios que ya crecen con Flowerpot y lo que dicen sus dueños.",
  alternates: { canonical: "/socios" },
  openGraph: {
    title: "Gimnasios que usan Flowerpot | Flowerpot",
    description: "Gimnasios que ya crecen con Flowerpot.",
    url: "/socios",
    // Definir `openGraph` reemplaza el del layout: hay que repetir la imagen.
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gimnasios que usan Flowerpot | Flowerpot",
    description: "Gimnasios que ya crecen con Flowerpot.",
    images: ["/opengraph-image"],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Socios", path: "/socios" },
        ])}
      />
      <MembersPage />
    </>
  );
}
