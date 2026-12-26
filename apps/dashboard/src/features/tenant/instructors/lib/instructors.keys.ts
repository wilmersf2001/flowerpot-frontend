import type { InstructorFilters, InstructorListParams } from "./instructors.types";

/** Fábrica de query-keys de React Query para el módulo de instructores. */
export const instructorKeys = {
  all: ["instructors"] as const,
  lists: () => [...instructorKeys.all, "list"] as const,
  list: (params: InstructorListParams) => [...instructorKeys.lists(), params] as const,
  detail: (id: string) => [...instructorKeys.all, "detail", id] as const,
  options: (search: string, filters: InstructorFilters = {}) =>
    [...instructorKeys.all, "options", filters, search] as const,
};
