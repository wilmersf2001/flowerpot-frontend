import { NotificationSettingsPage } from "@/features/tenant/notification-settings";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Notificaciones" };

export default function Page() {
  return <NotificationSettingsPage />;
}
