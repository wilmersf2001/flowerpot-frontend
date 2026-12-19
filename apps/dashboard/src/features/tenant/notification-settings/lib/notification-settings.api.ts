import { apiClient, unwrapEnvelope } from "@repo/api-client";
import type {
  NotificationSettings,
  SendTestResult,
  UpdateNotificationSettingsInput,
} from "./notification-settings.types";

export const NOTIFICATION_SETTINGS_ENDPOINT = "/notification-settings";

async function show(): Promise<NotificationSettings> {
  const { data } = await apiClient.get<unknown>(NOTIFICATION_SETTINGS_ENDPOINT);
  return unwrapEnvelope<NotificationSettings>(data);
}

async function update(
  input: UpdateNotificationSettingsInput,
): Promise<NotificationSettings> {
  const { data } = await apiClient.patch<unknown>(
    NOTIFICATION_SETTINGS_ENDPOINT,
    input,
  );
  return unwrapEnvelope<NotificationSettings>(data);
}

/** Envía ya el aviso (marcado como prueba) a `email` o a los guardados. */
async function sendTest(email?: string): Promise<SendTestResult> {
  const { data } = await apiClient.post<unknown>(
    `${NOTIFICATION_SETTINGS_ENDPOINT}/test`,
    {
      email: email || undefined,
    },
  );
  return unwrapEnvelope<SendTestResult>(data);
}

/** HTML del correo tal como llegaría hoy (requiere token: se pide como texto). */
async function preview(): Promise<string> {
  const { data } = await apiClient.get<string>(
    `${NOTIFICATION_SETTINGS_ENDPOINT}/preview`,
    {
      responseType: "text",
    },
  );
  return data;
}

export const notificationSettingsApi = { show, update, sendTest, preview };
