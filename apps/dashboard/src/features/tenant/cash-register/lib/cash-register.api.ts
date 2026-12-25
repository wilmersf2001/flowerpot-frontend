import {
  apiClient,
  ApiError,
  unwrapEnvelope,
  unwrapPaginated,
} from "@repo/api-client";
import { Paginated } from "@repo/types";
import { buildListParams } from "@/features/_shared/list-params";
import { toBoolean } from "@/features/_shared/format";
import {
  CASH_MOVEMENTS_ENDPOINT,
  CASH_MOVEMENTS_PER_PAGE,
  CASH_REGISTER_CLOSE_ENDPOINT,
  CASH_REGISTER_CURRENT_ENDPOINT,
  CASH_REGISTER_LAST_CLOSING_ENDPOINT,
  CASH_REGISTER_OPEN_ENDPOINT,
  CASH_REGISTERS_ENDPOINT,
  CASH_REGISTERS_PER_PAGE,
} from "./cash-register.constants";
import {
  CashChannelSummary,
  CashMovementListParams,
  CashMovementRow,
  CashRegisterCatalog,
  LastClosing,
  CashRegisterListParams,
  CashRegisterRow,
  CashRegisterSummary,
  CloseCashRegisterInput,
  CreateCashMovementInput,
  DigitalRange,
  DigitalSummary,
  OpenCashRegisterInput,
  VoidCashMovementInput,
} from "./cash-register.types";

/** El backend manda varios campos numéricos/anidados con forma inconsistente. */
function toCashRegisterRow(raw: Record<string, unknown>): CashRegisterRow {
  const branch = raw.branch as Record<string, unknown> | undefined;
  // `CashRegisterResource` manda opened_by/closed_by como { id, name }
  const openedBy = (raw.opened_by ?? raw.opened_by_user) as Record<string, unknown> | null | undefined;
  const closedBy = (raw.closed_by ?? raw.closed_by_user) as Record<string, unknown> | null | undefined;
  return {
    id: String(raw.id),
    branch_id: String(raw.branch_id ?? branch?.id ?? ""),
    opened_by: openedBy?.id == null ? null : String(openedBy.id),
    closed_by: closedBy?.id == null ? null : String(closedBy.id),
    status: String(raw.status ?? "open") as CashRegisterRow["status"],
    opening_balance: Number(raw.opening_balance ?? 0),
    // Nombres reales de la API: closing_balance, expected_cash_balance y
    // cash_difference (antes se leían otros y salían en 0 o vacíos).
    closing_amount:
      raw.closing_balance == null ? null : Number(raw.closing_balance),
    current_balance: Number(raw.expected_cash_balance ?? 0),
    difference: raw.cash_difference == null ? null : Number(raw.cash_difference),
    opened_at: String(raw.opened_at ?? ""),
    closed_at: raw.closed_at == null ? null : String(raw.closed_at),
    opening_notes: raw.opening_notes == null ? null : String(raw.opening_notes),
    closing_notes: raw.closing_notes == null ? null : String(raw.closing_notes),
    is_stale: toBoolean(raw.is_stale),
    expected_opening:
      raw.expected_opening == null ? null : Number(raw.expected_opening),
    opening_difference_reason:
      raw.opening_difference_reason == null
        ? null
        : String(raw.opening_difference_reason),
    handed_over_amount: Number(raw.handed_over_amount ?? 0),
    handed_over_to: raw.handed_over_to == null ? null : String(raw.handed_over_to),
    remaining_balance:
      raw.remaining_balance == null ? null : Number(raw.remaining_balance),
    closed_late: toBoolean(raw.closed_late),
    branch_name: branch ? String(branch.name ?? "") : undefined,
    opened_by_name: openedBy ? String(openedBy.name ?? "") : undefined,
    closed_by_name: closedBy ? String(closedBy.name ?? "") : undefined,
  };
}

function toCashMovementRow(raw: Record<string, unknown>): CashMovementRow {
  const recordedBy = raw.recorded_by as Record<string, unknown> | undefined;
  const expense = raw.expense as Record<string, unknown> | undefined;
  const expenseCategory = expense?.category as
    Record<string, unknown> | undefined;
  return {
    id: String(raw.id),
    cash_register_id:
      raw.cash_register_id == null ? null : String(raw.cash_register_id),
    expense_id: raw.expense_id == null ? null : String(raw.expense_id),
    installment_id:
      raw.installment_id == null ? null : String(raw.installment_id),
    type: String(raw.type ?? "expense") as CashMovementRow["type"],
    category: raw.category == null ? null : String(raw.category),
    payment_method: String(
      raw.payment_method ?? "cash",
    ) as CashMovementRow["payment_method"],
    amount: Number(raw.amount ?? 0),
    description: String(raw.description ?? ""),
    reference: raw.reference == null ? null : String(raw.reference),
    is_automatic: toBoolean(raw.is_automatic),
    is_voided: toBoolean(raw.is_voided),
    is_locked: toBoolean(raw.is_locked),
    void_block: typeof raw.void_block === "string" ? raw.void_block : null,
    void_reason: raw.void_reason == null ? null : String(raw.void_reason),
    movement_at: String(raw.movement_at ?? ""),
    created_at: String(raw.created_at ?? ""),
    recorded_by_name: recordedBy ? String(recordedBy.name ?? "") : undefined,
    expense_description: expense
      ? String(expense.description ?? "")
      : undefined,
    expense_category_name: expenseCategory
      ? String(expenseCategory.name ?? "")
      : undefined,
  };
}

function toNamedRef(raw: unknown): { id: string; name: string } | null {
  if (raw == null || typeof raw !== "object") return null;
  const ref = raw as Record<string, unknown>;
  return { id: String(ref.id), name: String(ref.name ?? "") };
}

function toRecordOfNumbers(raw: unknown): Record<string, number> {
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, number>;
}

function toChannelRows(raw: unknown): CashChannelSummary[] {
  if (!Array.isArray(raw)) return [];
  return (raw as Record<string, unknown>[]).map((row) => ({
    method: String(row.method ?? "other"),
    is_physical: Boolean(row.is_physical),
    income: Number(row.income ?? 0),
    expense: Number(row.expense ?? 0),
    net: Number(row.net ?? 0),
    count: Number(row.count ?? 0),
  }));
}

function toCashRegisterSummary(
  raw: Record<string, unknown>,
): CashRegisterSummary {
  const register = raw.register as Record<string, unknown>;
  const totals = raw.totals as Record<string, unknown>;
  const movementsCount = raw.movements_count as Record<string, unknown>;
  return {
    register: {
      id: String(register.id),
      status: String(register.status ?? "open") as CashRegisterRow["status"],
      branch_id: String(register.branch_id ?? ""),
      branch_name:
        register.branch_name == null ? undefined : String(register.branch_name),
      opening_balance: Number(register.opening_balance ?? 0),
      opening_notes:
        register.opening_notes == null ? null : String(register.opening_notes),
      opened_at: String(register.opened_at ?? ""),
      closed_at: register.closed_at == null ? null : String(register.closed_at),
      opened_by: toNamedRef(register.opened_by),
      closed_by: toNamedRef(register.closed_by),
    },
    totals: {
      total_income: Number(totals.total_income ?? 0),
      total_expenses: Number(totals.total_expenses ?? 0),
      net_movement: Number(totals.net_movement ?? 0),
      cash_income: Number(totals.cash_income ?? 0),
      cash_expenses: Number(totals.cash_expenses ?? 0),
      expected_cash_balance: Number(totals.expected_cash_balance ?? 0),
      closing_balance:
        totals.closing_balance == null ? null : Number(totals.closing_balance),
      expected_cash:
        totals.expected_cash == null ? null : Number(totals.expected_cash),
      cash_difference:
        totals.cash_difference == null ? null : Number(totals.cash_difference),
      difference_type:
        totals.difference_type == null ? null : String(totals.difference_type),
    },
    pending_cash_expenses: {
      count: Number((raw.pending_cash_expenses as Record<string, unknown> | undefined)?.count ?? 0),
      total: Number((raw.pending_cash_expenses as Record<string, unknown> | undefined)?.total ?? 0),
    },
    movements_count: {
      total: Number(movementsCount?.total ?? 0),
      income: Number(movementsCount?.income ?? 0),
      expenses: Number(movementsCount?.expenses ?? 0),
      automatic: Number(movementsCount?.automatic ?? 0),
      voided: Number(movementsCount?.voided ?? 0),
    },
    income_by_method: toRecordOfNumbers(raw.income_by_method),
    income_by_category: toRecordOfNumbers(raw.income_by_category),
    expense_by_category: toRecordOfNumbers(raw.expense_by_category),
    by_method: toChannelRows(raw.by_method),
    refunds_total: Number(raw.refunds_total ?? 0),
    channel_split: {
      physical_cash: Number(
        (raw.channel_split as Record<string, unknown> | undefined)
          ?.physical_cash ?? 0,
      ),
      digital: Number(
        (raw.channel_split as Record<string, unknown> | undefined)?.digital ??
          0,
      ),
    },
  };
}

/** Caja abierta de la sede activa, o `null` si no hay ninguna (404). */
async function current(
  branchId?: string | null,
): Promise<CashRegisterRow | null> {
  try {
    const { data } = await apiClient.get<unknown>(
      CASH_REGISTER_CURRENT_ENDPOINT,
      {
        params: { branch_id: branchId ? Number(branchId) : undefined },
      },
    );
    return toCashRegisterRow(unwrapEnvelope<Record<string, unknown>>(data));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

async function open(input: OpenCashRegisterInput): Promise<CashRegisterRow> {
  const { data } = await apiClient.post<unknown>(
    CASH_REGISTER_OPEN_ENDPOINT,
    input,
  );
  return toCashRegisterRow(unwrapEnvelope<Record<string, unknown>>(data));
}

async function close(input: CloseCashRegisterInput): Promise<CashRegisterRow> {
  const { data } = await apiClient.post<unknown>(
    CASH_REGISTER_CLOSE_ENDPOINT,
    input,
  );
  return toCashRegisterRow(unwrapEnvelope<Record<string, unknown>>(data));
}

async function currentSummary(
  branchId?: string | null,
): Promise<CashRegisterSummary> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_REGISTER_CURRENT_ENDPOINT}/summary`,
    {
      params: { branch_id: branchId ? Number(branchId) : undefined },
    },
  );
  return toCashRegisterSummary(unwrapEnvelope<Record<string, unknown>>(data));
}

/** Movimientos digitales de la sede entre dos fechas, haya o no caja abierta. */
async function digitalMovements(
  params: CashMovementListParams & DigitalRange,
  branchId: string,
): Promise<Paginated<CashMovementRow>> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_MOVEMENTS_ENDPOINT}/digital`,
    {
      params: buildListParams(
        {
          ...params,
          branch_id: Number(branchId),
          sort_by: "movement_at",
          sort_order: "desc",
        },
        CASH_MOVEMENTS_PER_PAGE,
      ),
    },
  );
  const page = unwrapPaginated<Record<string, unknown>>(data);
  return { ...page, data: page.data.map(toCashMovementRow) };
}

async function digitalSummary(
  range: DigitalRange,
  branchId: string,
): Promise<DigitalSummary> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_MOVEMENTS_ENDPOINT}/digital/summary`,
    { params: { ...range, branch_id: Number(branchId) } },
  );
  const raw = unwrapEnvelope<Record<string, unknown>>(data);
  return {
    income: Number(raw.income ?? 0),
    expense: Number(raw.expense ?? 0),
    net: Number(raw.net ?? 0),
    by_method: toChannelRows(raw.by_method),
  };
}

async function currentMovements(
  params: CashMovementListParams = {},
  branchId?: string | null,
): Promise<Paginated<CashMovementRow>> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_REGISTER_CURRENT_ENDPOINT}/movements`,
    {
      params: buildListParams(
        { ...params, branch_id: branchId ? Number(branchId) : undefined },
        CASH_MOVEMENTS_PER_PAGE,
      ),
    },
  );
  const page = unwrapPaginated<Record<string, unknown>>(data);
  return { ...page, data: page.data.map(toCashMovementRow) };
}

async function history(
  params: CashRegisterListParams = {},
): Promise<Paginated<CashRegisterRow>> {
  const { data } = await apiClient.get<unknown>(CASH_REGISTERS_ENDPOINT, {
    params: buildListParams(params, CASH_REGISTERS_PER_PAGE),
  });
  const page = unwrapPaginated<Record<string, unknown>>(data);
  return { ...page, data: page.data.map(toCashRegisterRow) };
}

async function historyDetail(id: string): Promise<CashRegisterRow> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_REGISTERS_ENDPOINT}/${encodeURIComponent(id)}`,
  );
  return toCashRegisterRow(unwrapEnvelope<Record<string, unknown>>(data));
}

async function historySummary(id: string): Promise<CashRegisterSummary> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_REGISTERS_ENDPOINT}/${encodeURIComponent(id)}/summary`,
  );
  return toCashRegisterSummary(unwrapEnvelope<Record<string, unknown>>(data));
}

async function historyMovements(
  id: string,
  params: CashMovementListParams = {},
): Promise<Paginated<CashMovementRow>> {
  const { data } = await apiClient.get<unknown>(
    `${CASH_REGISTERS_ENDPOINT}/${encodeURIComponent(id)}/movements`,
    {
      params: buildListParams(params, CASH_MOVEMENTS_PER_PAGE),
    },
  );
  const page = unwrapPaginated<Record<string, unknown>>(data);
  return { ...page, data: page.data.map(toCashMovementRow) };
}

async function createMovement(
  input: CreateCashMovementInput,
): Promise<CashMovementRow> {
  const { data } = await apiClient.post<unknown>(
    CASH_MOVEMENTS_ENDPOINT,
    input,
  );
  return toCashMovementRow(unwrapEnvelope<Record<string, unknown>>(data));
}

async function voidMovement(
  id: string,
  input: VoidCashMovementInput,
): Promise<CashMovementRow> {
  const { data } = await apiClient.delete<unknown>(
    `${CASH_MOVEMENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    { data: input },
  );
  return toCashMovementRow(unwrapEnvelope<Record<string, unknown>>(data));
}

/** Último cierre de la sede (o `null` si nunca se cerró una caja ahí). */
async function lastClosing(branchId: string): Promise<LastClosing | null> {
  const { data } = await apiClient.get<unknown>(CASH_REGISTER_LAST_CLOSING_ENDPOINT, {
    params: { branch_id: Number(branchId) },
  });
  // Sin cierre previo la API responde sin `data` (successResponse omite el
  // null), así que unwrapEnvelope devolvería el sobre entero: se valida el campo.
  const closing = unwrapEnvelope<Partial<LastClosing> | null>(data);
  return closing && typeof closing.closing_balance === "number"
    ? {
        closing_balance: closing.closing_balance,
        handed_over_amount: closing.handed_over_amount ?? 0,
        remaining_balance: closing.remaining_balance ?? closing.closing_balance,
        closed_at: closing.closed_at ?? null,
      }
    : null;
}

async function catalog(): Promise<CashRegisterCatalog> {
  const { data } = await apiClient.get<unknown>("/cash-register/catalog");
  const raw = unwrapEnvelope<Record<string, unknown>>(data);
  return {
    payment_methods: (raw.payment_methods as string[]) ?? [],
    income_categories: (raw.income_categories as string[]) ?? [],
    expense_categories: (raw.expense_categories as string[]) ?? [],
    physical_cash_methods: (raw.physical_cash_methods as string[]) ?? [],
    statuses: (raw.statuses as string[]) ?? [],
  };
}

export const cashRegisterApi = {
  digitalMovements,
  digitalSummary,
  current,
  open,
  close,
  currentSummary,
  currentMovements,
  history,
  historyDetail,
  historySummary,
  historyMovements,
  createMovement,
  voidMovement,
  catalog,
  lastClosing,
};
