import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationSettingsApi } from "./notification-settings.api";
import type { UpdateNotificationSettingsInput } from "./notification-settings.types";

export const notificationSettingsKeys = {
  all: ["notification-settings"] as const,
  preview: () => [...notificationSettingsKeys.all, "preview"] as const,
};

export function useNotificationSettings() {
  return useQuery({
    queryKey: notificationSettingsKeys.all,
    queryFn: notificationSettingsApi.show,
  });
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateNotificationSettingsInput) =>
      notificationSettingsApi.update(input),
    onSuccess: (data) => {
      queryClient.setQueryData(notificationSettingsKeys.all, data);
      return queryClient.invalidateQueries({
        queryKey: notificationSettingsKeys.preview(),
      });
    },
  });
}

export function useSendTestAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email?: string) => notificationSettingsApi.sendTest(email),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationSettingsKeys.all }),
  });
}

/** Vista previa del correo; solo se pide al abrirla. */
export function useAlertPreview(enabled: boolean) {
  return useQuery({
    queryKey: notificationSettingsKeys.preview(),
    queryFn: notificationSettingsApi.preview,
    enabled,
  });
}
