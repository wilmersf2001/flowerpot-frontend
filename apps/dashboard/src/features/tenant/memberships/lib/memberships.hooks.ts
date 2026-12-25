import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { ComboboxOption } from "@repo/ui/combobox";
import { fromCents } from "@/features/_shared/format";
import { useAsyncOptions } from "@/features/_shared/use-async-options";
import { membershipsApi } from "./memberships.api";
import { membershipKeys } from "./memberships.keys";
import {
  CancelMembershipInput,
  CreateFollowUpInput,
  CreateMembershipInput,
  ExpiringListParams,
  FreezeMembershipInput,
  MembershipFilters,
  MembershipListParams,
  MembershipRow,
  RenewMembershipInput,
  UpdateMembershipBranchesInput,
  UpdateMembershipInput,
} from "./memberships.types";

export { useMembershipPlanOptions } from "@/features/tenant/membership-plans";
export { useMemberOptions } from "@/features/tenant/members";

/** Membresías por vencer / recién vencidas, para el seguimiento. */
export function useExpiringMemberships(params: ExpiringListParams = {}) {
  return useQuery({
    queryKey: membershipKeys.expiring(params),
    queryFn: () => membershipsApi.expiring(params),
    placeholderData: keepPreviousData,
  });
}

/** Conteos por tramo (hoy, 1–3 días, 4–7, vencidas, sin contactar…). */
export function useExpiringSummary(params: Pick<ExpiringListParams, "days" | "expired_days">) {
  return useQuery({
    queryKey: membershipKeys.expiringSummary(params),
    queryFn: () => membershipsApi.expiringSummary(params),
    placeholderData: keepPreviousData,
  });
}

/** Contactos registrados de una membresía (más reciente primero). */
export function useMembershipFollowUps(membershipId: number | null) {
  return useQuery({
    queryKey: membershipKeys.followUps(membershipId ?? 0),
    queryFn: () => membershipsApi.followUps(membershipId as number),
    enabled: membershipId != null,
  });
}

export function useCreateFollowUp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CreateFollowUpInput }) =>
      membershipsApi.createFollowUp(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
  });
}

/** Lista paginada de membresías, con búsqueda opcional (`search`). */
export function useMemberships(params: MembershipListParams = {}) {
  return useQuery({
    queryKey: membershipKeys.list(params),
    queryFn: () => membershipsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Precio del plan como texto numérico (`"100.00"`), o `""` si no se puede leer. */
function membershipPlanAmount(membership: MembershipRow): string {
  if (membership.plan_price_cents != null) {
    return fromCents(membership.plan_price_cents).toFixed(2);
  }
  // `"S/. 100.00"` -> `"100.00"`
  const amount = Number(
    membership.plan_price_formatted?.replace(/[^\d.]/g, ""),
  );
  return Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : "";
}

/** Fila de membresía -> opción de combobox (socio + plan como texto secundario). */
const toMembershipOption = (membership: MembershipRow): ComboboxOption => ({
  value: String(membership.id),
  label: membership.member_name || String(membership.member_id),
  hint: membership.plan_name || undefined,
  data: { amount: membershipPlanAmount(membership) },
});

/**
 * Adaptador para `AsyncCombobox`: membresías paginadas por scroll, filtradas
 * por `search`. Lo usa el formulario de alta de `payments` (a qué membresía
 * se le está registrando el cobro).
 */
export function useMembershipOptions(
  enabled = true,
  filters: MembershipFilters = {},
) {
  return useAsyncOptions<MembershipRow>({
    queryKey: (search) => membershipKeys.options(search, filters),
    fetchPage: ({ search, page }) =>
      membershipsApi.list({ search, page, perPage: 20, ...filters }),
    toOption: toMembershipOption,
    enabled,
  });
}

export function useCreateMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMembershipInput) => membershipsApi.create(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
  });
}

/** Historial de membresías de un socio (solo se pide con un `memberId`). */
export function useMemberMembershipHistory(memberId: number | null) {
  return useQuery({
    queryKey: membershipKeys.memberHistory(memberId ?? 0),
    queryFn: () => membershipsApi.memberHistory(memberId!),
    enabled: memberId !== null,
  });
}

/**
 * Cancelar (con devolución opcional). Una devolución mueve caja y pagos, así
 * que se refrescan también esos listados (por clave, para no importar sus
 * módulos y crear un ciclo).
 */
export function useCancelMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CancelMembershipInput }) =>
      membershipsApi.cancel(id, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["payments"] }),
        queryClient.invalidateQueries({ queryKey: ["members"] }),
        queryClient.invalidateQueries({ queryKey: ["cash-register"] }),
        queryClient.invalidateQueries({ queryKey: ["biometricScans"] }),
      ]),
  });
}

/** Efecto de congelar. Siempre se pide de nuevo: depende del día y de las reservas. */
export function useFreezePreview(membershipId: number | null, resumesOn = "") {
  return useQuery({
    queryKey: membershipKeys.freezePreview(membershipId ?? 0, resumesOn),
    queryFn: () =>
      membershipsApi.freezePreview(membershipId!, resumesOn || undefined),
    enabled: membershipId !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

/** Congelar cambia la vigencia, el estado del socio y sus reservas de clases. */
function invalidateAfterFreeze(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
    queryClient.invalidateQueries({ queryKey: ["members"] }),
    queryClient.invalidateQueries({ queryKey: ["class-enrollments"] }),
    queryClient.invalidateQueries({ queryKey: ["class-sessions"] }),
  ]);
}

export function useFreezeMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: FreezeMembershipInput }) =>
      membershipsApi.freeze(id, input),
    onSuccess: () => invalidateAfterFreeze(queryClient),
  });
}

export function useUnfreezeMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => membershipsApi.unfreeze(id),
    onSuccess: () => invalidateAfterFreeze(queryClient),
  });
}

export function useRenewMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input?: RenewMembershipInput }) =>
      membershipsApi.renew(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
  });
}

export function useUpdateMembershipBranches() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: UpdateMembershipBranchesInput;
    }) => membershipsApi.updateBranches(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
  });
}

export function useUpdateMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateMembershipInput }) =>
      membershipsApi.update(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
  });
}
