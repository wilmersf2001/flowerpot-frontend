import { HelpIndexPage } from "@/features/tenant/help";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Centro de ayuda" };

export default function Page() {
  return <HelpIndexPage />;
}
