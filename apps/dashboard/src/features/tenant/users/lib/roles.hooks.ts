import { useCallback } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/tenant/auth";
import { rolesApi } from "./roles.api";
import { permissionKeys, roleKeys } from "./roles.keys";
import { ROLES_PER_PAGE } from "./roles.constants";
import { RoleInput, RoleRow } from "./roles.types";

/**
 * Lista de roles del gimnasio. Es una lista acotada (predeterminados +
 * personalizados), así que se trae completa en una sola página.
 */
export function useRoles({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: roleKeys.lists(),
    queryFn: () => rolesApi.list({ page: 1, perPage: ROLES_PER_PAGE }),
    enabled,
  });
}

/**
 * `(permisos) => boolean`: ¿el usuario actual puede repartir estos permisos?
 * Misma regla que la API (`User::canGrantPermissions`): el dueño puede todo;
 * el resto solo los que ya tiene. Sirve para filtrar los roles que puede
 * asignar y los permisos que puede marcar al crear/editar un rol.
 */
export function useCanGrant() {
  const { data: me } = useCurrentUser();
  return useCallback(
    (permissions: string[]) => {
      if (me?.isOwner) return true;
      const own = new Set(me?.permissions ?? []);
      return permissions.every((name) => own.has(name));
    },
    [me],
  );
}

/** Nombres de permiso de un rol de la lista. */
export function rolePermissionNames(role: RoleRow): string[] {
  return role.permissions.map((p) => p.name);
}

/** Catálogo de permisos agrupado por módulo, para la matriz del formulario. */
export function usePermissionCatalog() {
  return useQuery({
    queryKey: permissionKeys.catalog(),
    queryFn: () => rolesApi.permissions(),
    // El catálogo de permisos es fijo (no cambia en runtime); evita refetches.
    staleTime: Infinity,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RoleInput) => rolesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.all }),
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: RoleInput }) =>
      rolesApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.all }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rolesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.all }),
  });
}
