import type {
  ExpiringListParams,
  MembershipFilters,
  MembershipListParams,
} from "./memberships.types";

/** Fábrica de query-keys de React Query para el módulo de membresías. */
export const membershipKeys = {
  all: ["memberships"] as const,
  lists: () => [...membershipKeys.all, "list"] as const,
  list: (params: MembershipListParams) =>
    [...membershipKeys.lists(), params] as const,
  /** Combobox asíncrono: list paginado por scroll, keyeado por texto. */
  options: (search: string, filters: MembershipFilters = {}) =>
    [...membershipKeys.all, "options", filters, search] as const,
  /**
   * Historial de un socio. Cuelga de `all` para refrescarse solo al renovar,
   * cancelar o cobrar (todas esas mutaciones invalidan `membershipKeys.all`).
   */
  memberHistory: (memberId: number) =>
    [...membershipKeys.all, "member-history", memberId] as const,
  /** Por vencer: cuelgan de `all` para salir de la lista al renovar o cobrar. */
  expiring: (params: ExpiringListParams) =>
    [...membershipKeys.all, "expiring", params] as const,
  expiringSummary: (params: Pick<ExpiringListParams, "days" | "expired_days">) =>
    [...membershipKeys.all, "expiring-summary", params] as const,
  /**
   * Vista previa de congelar. NO cuelga de `all`: al congelar se invalidaría
   * con el diálogo aún abierto y mostraría "ya está congelada".
   */
  freezePreview: (membershipId: number, resumesOn: string) =>
    ["membership-freeze-preview", membershipId, resumesOn] as const,
  followUps: (membershipId: number) =>
    [...membershipKeys.all, "follow-ups", membershipId] as const,
};
