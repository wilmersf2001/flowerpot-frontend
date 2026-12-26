import {
  keepPreviousData,
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { Paginated } from "@repo/types";
import { classSchedulesApi } from "./class-schedules.api";
import { classScheduleKeys } from "./class-schedules.keys";
import {
  ClassScheduleListParams,
  ClassScheduleRow,
  CreateClassScheduleInput,
  UpdateClassScheduleInput,
} from "./class-schedules.types";

/**
 * Un horario genera y actualiza sus sesiones en el backend: tras cualquier
 * cambio se refrescan también las listas de sesiones.
 */
const SESSIONS_KEY = ["class-sessions"] as const;

function invalidateSchedulesAndSessions(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
    queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
  ]);
}

/** Lista paginada de horarios recurrentes, con filtros opcionales. */
export function useClassSchedules(params: ClassScheduleListParams = {}) {
  return useQuery({
    queryKey: classScheduleKeys.list(params),
    queryFn: () => classSchedulesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateClassScheduleInput) => classSchedulesApi.create(input),
    onSuccess: () => invalidateSchedulesAndSessions(queryClient),
  });
}

export function useUpdateClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateClassScheduleInput }) =>
      classSchedulesApi.update(id, input),
    onSuccess: () => invalidateSchedulesAndSessions(queryClient),
  });
}

export function useDeleteClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => classSchedulesApi.remove(id),
    onSuccess: () => invalidateSchedulesAndSessions(queryClient),
  });
}

export function useRestoreClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => classSchedulesApi.restore(id),
    onSuccess: () => invalidateSchedulesAndSessions(queryClient),
  });
}

/**
 * Activa/desactiva un horario al vuelo (el `Switch` de la tabla), con
 * actualización optimista: la fila cambia de estado en el acto y se revierte
 * si el backend falla. No hay endpoint dedicado; se usa el `update` general
 * enviando solo `is_active`.
 */
export function useToggleClassScheduleActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (schedule: ClassScheduleRow) =>
      classSchedulesApi.update(schedule.id, { is_active: !schedule.is_active }),
    onMutate: async (schedule: ClassScheduleRow) => {
      await queryClient.cancelQueries({ queryKey: classScheduleKeys.lists() });
      const snapshots = queryClient.getQueriesData<Paginated<ClassScheduleRow>>({
        queryKey: classScheduleKeys.lists(),
      });
      for (const [key, page] of snapshots) {
        if (!page) continue;
        queryClient.setQueryData<Paginated<ClassScheduleRow>>(key, {
          ...page,
          data: page.data.map((row) =>
            row.id === schedule.id ? { ...row, is_active: !row.is_active } : row,
          ),
        });
      }
      return { snapshots };
    },
    onError: (_err, _schedule, context) => {
      for (const [key, page] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, page);
      }
    },
    onSettled: () => invalidateSchedulesAndSessions(queryClient),
  });
}
