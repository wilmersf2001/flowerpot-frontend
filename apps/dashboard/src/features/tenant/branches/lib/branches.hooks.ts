"use client";

import { useEffect } from "react";
import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelectedBranch } from "@/components/branch";
import type { Paginated } from "@repo/types";
import type { ComboboxOption } from "@repo/ui/combobox";
import { useAsyncOptions } from "@/features/_shared/use-async-options";
import { authKeys } from "@/features/tenant/auth";
import { branchesApi } from "./branches.api";
import { branchKeys } from "./branches.keys";
import { BranchListParams, BranchRow, CreateBranchInput, UpdateBranchInput, BranchFilters } from "./branches.types";

/**
 * `BranchProvider` (el switcher de sede) lee las sedes desde `/auth/me`, no
 * desde este listado — así que cada mutación que cambia sedes debe invalidar
 * también `authKeys.me()` o el switcher queda desactualizado hasta un reload
 * completo (esa query tiene `staleTime` de 5 min y no se refresca sola).
 */
function invalidateBranchesAndCurrentUser(queryClient: ReturnType<typeof useQueryClient>): void {
  queryClient.invalidateQueries({ queryKey: branchKeys.all });
  queryClient.invalidateQueries({ queryKey: authKeys.me() });
}

/** Lista paginada de sedes, con búsqueda opcional (`search`). */
export function useBranches(params: BranchListParams = {}) {
  return useQuery({
    queryKey: branchKeys.list(params),
    queryFn: () => branchesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBranchInput) => branchesApi.create(input),
    onSuccess: () => invalidateBranchesAndCurrentUser(queryClient),
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateBranchInput }) =>
      branchesApi.update(id, input),
    onSuccess: () => invalidateBranchesAndCurrentUser(queryClient),
  });
}

export function useDeleteBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => branchesApi.remove(id),
    onSuccess: () => invalidateBranchesAndCurrentUser(queryClient),
  });
}

export function useRestoreBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => branchesApi.restore(id),
    onSuccess: () => invalidateBranchesAndCurrentUser(queryClient),
  });
}

/**
 * Activa/desactiva una sede al vuelo (el `Switch` de la tabla), con
 * actualización optimista: la fila cambia de estado en el acto y se revierte
 * si el backend falla (p. ej. al intentar desactivar la única sede activa).
 */
export function useToggleBranchActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => branchesApi.toggleActive(id),
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: branchKeys.lists() });
      const snapshots = queryClient.getQueriesData<Paginated<BranchRow>>({
        queryKey: branchKeys.lists(),
      });
      for (const [key, page] of snapshots) {
        if (!page) continue;
        queryClient.setQueryData<Paginated<BranchRow>>(key, {
          ...page,
          data: page.data.map((branch) =>
            branch.id === id ? { ...branch, is_active: !branch.is_active } : branch,
          ),
        });
      }
      return { snapshots };
    },
    onError: (_err, _id, context) => {
      for (const [key, page] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, page);
      }
    },
    onSettled: () => invalidateBranchesAndCurrentUser(queryClient),
  });
}

const toBranchOption = (branch: BranchRow): ComboboxOption => ({
  value: String(branch.id),
  label: branch.name,
});

/** Opciones asíncronas de sede (buscador por nombre): las sedes a las que accede el usuario. */
export function useBranchOptions(enabled = true, filters: BranchFilters = {}) {
  return useAsyncOptions<BranchRow>({
    queryKey: (search) => branchKeys.options(search, filters),
    fetchPage: ({ search, page }) => branchesApi.list({ search, page, perPage: 20, ...filters }),
    toOption: toBranchOption,
    enabled,
  });
}

/**
 * Sedes donde se puede REGISTRAR algo (compra, horario, equipo…): solo las
 * activas y, además, solo las asignadas al usuario (el backend ya limita el
 * listado a sus sedes; el gym_owner ve todas). Úsalo en los formularios; los
 * filtros de listados siguen con `useBranchOptions` para poder ver el
 * historial de sedes desactivadas.
 */
export function useActiveBranchOptions(enabled = true) {
  return useBranchOptions(enabled, ACTIVE_ONLY);
}

const ACTIVE_ONLY: BranchFilters = { is_active: 1 };

/**
 * Preselecciona la sede activa del switcher global al crear un registro, para
 * no obligar a elegirla cada vez. No pisa un valor ya elegido ni toca la edición.
 */
export function useDefaultBranchOnCreate<T extends FieldValues>(
  form: UseFormReturn<T>,
  { open, isEdit, name = "branch_id" as Path<T> }: { open: boolean; isEdit: boolean; name?: Path<T> },
): void {
  const { selectedBranchId } = useSelectedBranch();
  const { getValues, setValue } = form;
  useEffect(() => {
    if (!open || isEdit || !selectedBranchId) return;
    if (!getValues(name)) setValue(name, selectedBranchId as PathValue<T, Path<T>>);
  }, [open, isEdit, selectedBranchId, getValues, setValue, name]);
}

/**
 * Todas las sedes del gimnasio, para elegir a cuáles da entrada un plan o una
 * membresía. Para registrar algo en una sede usa `useBranchOptions`.
 */
export function useBranchCatalogOptions(enabled = true) {
  return useAsyncOptions<BranchRow>({
    queryKey: branchKeys.catalog,
    fetchPage: ({ search, page }) =>
      branchesApi.list({ search, page, perPage: 20, catalog: 1 }),
    toOption: toBranchOption,
    enabled,
  });
}
