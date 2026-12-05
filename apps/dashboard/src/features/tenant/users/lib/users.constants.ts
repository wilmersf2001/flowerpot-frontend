/** Ruta del recurso en la API (el `apiClient` le antepone `/api/proxy`). */
export const USERS_ENDPOINT = "/users";

/** Tamaño de página por defecto del list de usuarios. */
export const USERS_PER_PAGE = 10;

/** Nombre legible de los roles de fábrica; uno personalizado se muestra tal cual. */
export const ROLE_LABELS: Record<string, string> = {
  gym_owner: "Dueño",
  admin: "Administrador",
  receptionist: "Recepcionista",
  instructor: "Instructor",
  accountant: "Contador",
};

export function roleLabel(role: string | null | undefined): string {
  return role ? (ROLE_LABELS[role] ?? role) : "Sin rol";
}
