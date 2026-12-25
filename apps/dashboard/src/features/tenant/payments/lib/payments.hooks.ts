import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { memberKeys } from "@/features/tenant/members";
import { membershipKeys } from "@/features/tenant/memberships";
import { paymentsApi } from "./payments.api";
import { paymentKeys } from "./payments.keys";
import {
  CreateInstallmentInput,
  CreatePaymentInput,
  PaymentListParams,
  RefundPaymentInput,
  ReschedulePaymentInput,
  UpdatePaymentInput,
} from "./payments.types";
import { useSelectedBranch } from "@/components/branch";

export { useMembershipOptions } from "@/features/tenant/memberships";

/**
 * Cobrar o reembolsar cambia el estado de la membresía (pendiente -> activa,
 * reembolso -> cancelada) y con ello la columna "Membresía" de socios.
 */
function invalidateAfterMoneyChange(queryClient: QueryClient) {
  return Promise.all([
    // Cobros y devoluciones mueven la caja (por clave, sin importar el módulo)
    queryClient.invalidateQueries({ queryKey: ["cash-register"] }),
    queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
    queryClient.invalidateQueries({ queryKey: membershipKeys.all }),
    queryClient.invalidateQueries({ queryKey: memberKeys.all }),
    // El panel del lector muestra la deuda de cada socio
    queryClient.invalidateQueries({ queryKey: ["biometricScans"] }),
  ]);
}

/** Lista paginada de pagos, con búsqueda opcional (`search`). */
export function usePayments(params: PaymentListParams = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: PaymentListParams = {
    ...params,
    branch_id: selectedBranchId,
  };
  return useQuery({
    queryKey: paymentKeys.list(listParams),
    queryFn: () => paymentsApi.list(listParams),
    placeholderData: keepPreviousData,
  });
}

/** Detalle de un pago, con el historial de fechas acordadas. */
export function usePaymentDetail(id: number | null) {
  return useQuery({
    queryKey: paymentKeys.detail(id ?? 0),
    queryFn: () => paymentsApi.get(id!),
    enabled: id !== null,
  });
}

/** Saldos de un socio en cualquier sede (aviso al crear o renovar). */
export function useMemberBalances(memberId: number | null) {
  const params: PaymentListParams = {
    member_id: memberId ?? undefined,
    with_balance: 1,
  };
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => paymentsApi.list(params),
    enabled: memberId !== null,
  });
}

/** Conteos de "Por cobrar" en la sede activa. */
export function usePaymentBalancesSummary() {
  const { selectedBranchId } = useSelectedBranch();
  return useQuery({
    queryKey: paymentKeys.balancesSummary(selectedBranchId),
    queryFn: () => paymentsApi.balancesSummary(selectedBranchId),
    enabled: selectedBranchId !== null,
  });
}

/** Nueva fecha para pagar el saldo. */
export function useReschedulePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ReschedulePaymentInput }) =>
      paymentsApi.reschedule(id, input),
    onSuccess: () => invalidateAfterMoneyChange(queryClient),
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  const { selectedBranchId } = useSelectedBranch();
  return useMutation({
    mutationFn: (input: CreatePaymentInput) =>
      paymentsApi.create({
        ...input,
        branch_id: selectedBranchId ? Number(selectedBranchId) : null,
      }),
    onSuccess: () =>
      invalidateAfterMoneyChange(queryClient),
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdatePaymentInput }) =>
      paymentsApi.update(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => paymentsApi.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}

/**
 * Registra un abono adicional (`POST /payments/{id}/installments`). El dinero
 * entra a la sede activa, aunque el pago sea de otra: es donde se recibe.
 */
export function useAddInstallment() {
  const queryClient = useQueryClient();
  const { selectedBranchId } = useSelectedBranch();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: CreateInstallmentInput;
    }) =>
      paymentsApi.storeInstallment(id, {
        ...input,
        branch_id: selectedBranchId ? Number(selectedBranchId) : null,
      }),
    onSuccess: () =>
      invalidateAfterMoneyChange(queryClient),
  });
}

export function useRefundPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: RefundPaymentInput }) =>
      paymentsApi.refund(id, input),
    onSuccess: () =>
      invalidateAfterMoneyChange(queryClient),
  });
}
