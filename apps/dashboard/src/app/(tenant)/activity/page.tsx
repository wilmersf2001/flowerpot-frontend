import { AuditLogsPage } from "@/features/tenant/audit-logs";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Registro de actividad" };

export default function Page() {
  return <AuditLogsPage />;
}
