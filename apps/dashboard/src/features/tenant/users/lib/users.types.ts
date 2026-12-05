// TODO(gen): `api.d.ts` no confirma el shape real de `GET /users` (el schema
// `App.Http.Resources.Tenant.UserResource` tipa `is_owner` como `string`).
// Se normaliza a `boolean` en `users.api.ts` al mapear la fila.

import type { BaseListParams, ListFilters } from "@/features/_shared/list-params";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  /** Nombre del rol asignado, p. ej. `"gym_owner"`. */
  role: string;
  /** Dueño del gimnasio: sin eliminar ni quitarle el rol desde la UI. */
  is_owner: boolean;
  /** Desactivado = no puede iniciar sesión (la API también cierra sus sesiones). */
  is_active: boolean;
  /** Sedes asignadas (el dueño tiene acceso a todas aunque no estén aquí). */
  branches?: { id: number; name: string }[];
}

export type UserListParams = BaseListParams;

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type UserFilters = ListFilters<UserListParams>;

/** Cuerpo de `POST /users` (`StoreUserRequest`). */
export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  /** Rol inicial (no `gym_owner`; `admin` solo si lo crea el dueño). */
  role: string;
  /** Al menos una sede activa. */
  branch_ids: number[];
}

/**
 * Cuerpo de `PUT /users/{user}` (`UpdateUserRequest`). `password` va solo si
 * el usuario decide cambiarla.
 */
export interface UpdateUserInput {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  is_active?: boolean;
  branch_ids?: number[];
}
