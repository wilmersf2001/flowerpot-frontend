/** `GET /notification-settings` (fila única del gimnasio). */
export interface NotificationSettings {
  expiring_alert_enabled: boolean;
  expiring_alert_emails: string[];
  /** Días de anticipación (1–30). */
  expiring_alert_days: number;
  /** Incluir vencidas hace hasta N días sin renovar (0 = no). */
  expiring_alert_expired_days: number;
  /** "HH:MM" (en punto o y media), hora de Lima. */
  expiring_alert_time: string;
  /** No enviar el día que no haya nadie por vencer. */
  expiring_alert_skip_empty: boolean;
  expiring_alert_last_sent_at: string | null;
  expiring_alert_last_status: "sent" | "skipped" | "failed" | null;
  expiring_alert_last_error: string | null;
  max_emails: number;
  /** Driver de correo del servidor (`log` = no sale, se escribe en el log). */
  mailer: string;
}

export type UpdateNotificationSettingsInput = Pick<
  NotificationSettings,
  | "expiring_alert_enabled"
  | "expiring_alert_emails"
  | "expiring_alert_days"
  | "expiring_alert_expired_days"
  | "expiring_alert_time"
  | "expiring_alert_skip_empty"
>;

export interface SendTestResult {
  sent: boolean;
  count: number;
  recipients: string[];
}
