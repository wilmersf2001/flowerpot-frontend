import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { Paginated } from "@repo/types";
import type { ComboboxOption } from "@repo/ui/combobox";
import { useAsyncOptions } from "@/features/_shared/use-async-options";
import { staffApi } from "./staff.api";
import { staffKeys } from "./staff.keys";
import {
  CreateStaffInput,
  StaffFilters,
  StaffListParams,
  StaffRow,
  UpdateStaffInput,
} from "./staff.types";
import { useSelectedBranch } from "@/components/branch";

export { useJobPositionOptions } from "@/features/tenant/job-positions";
export { useBranchOptions } from "@/features/tenant/branches";

/** Lista paginada de personal, con búsqueda opcional (`search`). */
export function useStaff(params: StaffListParams = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: StaffListParams = {
    ...params,
    branch_id: selectedBranchId,
  };

  return useQuery({
    queryKey: staffKeys.list(listParams),
    queryFn: () => staffApi.list(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffInput) => staffApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateStaffInput }) =>
      staffApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => staffApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

export function useRestoreStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => staffApi.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

/**
 * Activa/desactiva a un miembro del personal al vuelo (el `Switch` de la
 * tabla), con actualización optimista: la fila cambia de estado en el acto y
 * se revierte si el backend falla. No hay endpoint dedicado; se usa el
 * `update` general enviando solo `is_active`.
 */
export function useToggleStaffActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (staff: StaffRow) =>
      staffApi.update(staff.id, { is_active: !staff.is_active }),
    onMutate: async (staff: StaffRow) => {
      await queryClient.cancelQueries({ queryKey: staffKeys.lists() });
      const snapshots = queryClient.getQueriesData<Paginated<StaffRow>>({
        queryKey: staffKeys.lists(),
      });
      for (const [key, page] of snapshots) {
        if (!page) continue;
        queryClient.setQueryData<Paginated<StaffRow>>(key, {
          ...page,
          data: page.data.map((row) =>
            row.id === staff.id ? { ...row, is_active: !row.is_active } : row,
          ),
        });
      }
      return { snapshots };
    },
    onError: (_err, _staff, context) => {
      for (const [key, page] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, page);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: staffKeys.all }),
  });
}

const toStaffOption = (staff: StaffRow): ComboboxOption => ({
  value: String(staff.id),
  label: staff.full_name,
  hint: staff.dni,
});

/** Opciones asíncronas de personal (buscador por nombre/DNI) para combobox. */
export function useStaffOptions(enabled = true, filters: StaffFilters = {}) {
  return useAsyncOptions<StaffRow>({
    queryKey: (search) => staffKeys.options(search, filters),
    fetchPage: ({ search, page }) =>
      staffApi.list({ search, page, perPage: 20, ...filters }),
    toOption: toStaffOption,
    enabled,
  });
}
