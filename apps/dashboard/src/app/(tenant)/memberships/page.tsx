import { MembershipsPage } from "@/features/tenant/memberships";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Membresías" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // `?tab=expiring` abre "Por vencer" (lo usa el enlace del aviso por correo).
  const { tab } = await searchParams;
  return (
    <MembershipsPage initialTab={tab === "expiring" ? "expiring" : "all"} />
  );
}
