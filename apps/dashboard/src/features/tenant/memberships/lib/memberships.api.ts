import {
  apiClient,
  unwrapEnvelope,
  unwrapPaginated,
  type Paginated,
} from "@repo/api-client";
import { buildListParams } from "@/features/_shared/list-params";
import {
  MEMBERSHIPS_ENDPOINT,
  MEMBERSHIPS_PER_PAGE,
} from "./memberships.constants";
import type {
  CancelMembershipInput,
  CreateFollowUpInput,
  CreateMembershipInput,
  ExpiringListParams,
  ExpiringMembershipRow,
  ExpiringSummary,
  FreezeMembershipInput,
  MembershipFollowUp,
  MembershipFreezePreview,
  MemberMembershipHistory,
  MembershipListParams,
  MembershipRow,
  RenewMembershipInput,
  UpdateMembershipBranchesInput,
  UpdateMembershipInput,
} from "./memberships.types";

async function list(
  params: MembershipListParams = {},
): Promise<Paginated<MembershipRow>> {
  const { data } = await apiClient.get<unknown>(MEMBERSHIPS_ENDPOINT, {
    params: buildListParams(params, MEMBERSHIPS_PER_PAGE),
  });
  return unwrapPaginated<MembershipRow>(data);
}

/** Detalle, con el resumen de su último pago. */
async function get(id: number): Promise<MembershipRow> {
  const { data } = await apiClient.get<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}`,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

async function create(input: CreateMembershipInput): Promise<MembershipRow> {
  const { data } = await apiClient.post<unknown>(MEMBERSHIPS_ENDPOINT, input);
  return unwrapEnvelope<MembershipRow>(data);
}

async function update(
  id: number,
  input: UpdateMembershipInput,
): Promise<MembershipRow> {
  const { data } = await apiClient.patch<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}`,
    input,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

/** Cancela y, si se pide, devuelve el dinero en el mismo paso. */
async function cancel(
  id: number,
  input: CancelMembershipInput,
): Promise<MembershipRow> {
  const { data } = await apiClient.post<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/cancel`,
    input,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

/** Línea de tiempo de membresías de un socio, con pagos y asistencias. */
async function memberHistory(memberId: number): Promise<MemberMembershipHistory> {
  const { data } = await apiClient.get<unknown>(
    `/members/${encodeURIComponent(memberId)}/memberships`,
  );
  return unwrapEnvelope<MemberMembershipHistory>(data);
}

/** Crea la siguiente membresía del socio (nace pendiente de pago). */
async function renew(
  id: number,
  input: RenewMembershipInput = {},
): Promise<MembershipRow> {
  const { data } = await apiClient.post<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/renew`,
    input,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

/** Qué pasaría al congelar (sin fecha: solo los días disponibles). */
async function freezePreview(
  id: number,
  resumesOn?: string,
): Promise<MembershipFreezePreview> {
  const { data } = await apiClient.get<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/freeze-preview`,
    { params: resumesOn ? { resumes_on: resumesOn } : {} },
  );
  return unwrapEnvelope<MembershipFreezePreview>(data);
}

async function freeze(
  id: number,
  input: FreezeMembershipInput,
): Promise<MembershipRow> {
  const { data } = await apiClient.post<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/freeze`,
    input,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

/** Reactiva hoy una membresía congelada. */
async function unfreeze(id: number): Promise<MembershipRow> {
  const { data } = await apiClient.post<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/unfreeze`,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

/** Reemplaza las sedes elegidas de una membresía de plan `limited`. */
async function updateBranches(
  id: number,
  input: UpdateMembershipBranchesInput,
): Promise<MembershipRow> {
  const { data } = await apiClient.put<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${encodeURIComponent(id)}/branches`,
    input,
  );
  return unwrapEnvelope<MembershipRow>(data);
}

const EXPIRING_ENDPOINT = `${MEMBERSHIPS_ENDPOINT}/expiring`;

async function expiring(
  params: ExpiringListParams = {},
): Promise<Paginated<ExpiringMembershipRow>> {
  const { data } = await apiClient.get<unknown>(EXPIRING_ENDPOINT, {
    params: buildListParams(params, MEMBERSHIPS_PER_PAGE),
  });
  return unwrapPaginated<ExpiringMembershipRow>(data);
}

async function expiringSummary(
  params: Pick<ExpiringListParams, "days" | "expired_days"> = {},
): Promise<ExpiringSummary> {
  const { data } = await apiClient.get<unknown>(`${EXPIRING_ENDPOINT}/summary`, { params });
  return unwrapEnvelope<ExpiringSummary>(data);
}

/** Excel con los mismos filtros de la lista (requiere token: se pide como blob). */
async function exportExpiring(params: ExpiringListParams = {}): Promise<Blob> {
  // El backend exporta todo lo filtrado: la paginación no aplica.
  const { data } = await apiClient.get<Blob>(`${EXPIRING_ENDPOINT}/export`, {
    params: buildListParams({ ...params, page: undefined }, MEMBERSHIPS_PER_PAGE),
    responseType: "blob",
  });
  return data;
}

async function followUps(membershipId: number): Promise<MembershipFollowUp[]> {
  const { data } = await apiClient.get<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${membershipId}/follow-ups`,
  );
  return unwrapEnvelope<MembershipFollowUp[]>(data);
}

async function createFollowUp(
  membershipId: number,
  input: CreateFollowUpInput,
): Promise<MembershipFollowUp> {
  const { data } = await apiClient.post<unknown>(
    `${MEMBERSHIPS_ENDPOINT}/${membershipId}/follow-ups`,
    input,
  );
  return unwrapEnvelope<MembershipFollowUp>(data);
}

export const membershipsApi = {
  expiring,
  expiringSummary,
  exportExpiring,
  followUps,
  createFollowUp,
  list,
  get,
  create,
  update,
  updateBranches,
  renew,
  memberHistory,
  cancel,
  freezePreview,
  freeze,
  unfreeze,
};
