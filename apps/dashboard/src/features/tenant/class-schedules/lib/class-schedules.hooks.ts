import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelectedBranch } from "@/components/branch";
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
 * Lista paginada de horarios recurrentes, con filtros opcionales.
 * Se filtra por la sede activa del switcher global; la página no la pasa.
 * Deshabilitada hasta tener sede, para no listar registros de otras sedes.
 */
export function useClassSchedules(params: Omit<ClassScheduleListParams, "branch_id"> = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: ClassScheduleListParams = { ...params, branch_id: selectedBranchId ?? undefined };
  return useQuery({
    queryKey: classScheduleKeys.list(listParams),
    queryFn: () => classSchedulesApi.list(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

export function useCreateClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateClassScheduleInput) => classSchedulesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
  });
}

export function useUpdateClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateClassScheduleInput }) =>
      classSchedulesApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
  });
}

export function useDeleteClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => classSchedulesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
  });
}

export function useRestoreClassSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => classSchedulesApi.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
  });
}
