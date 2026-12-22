import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { cashRegisterKeys } from "@/features/tenant/cash-register";
import { classEnrollmentKeys } from "@/features/tenant/class-enrollments/lib/class-enrollments.keys";
import { classSessionsApi } from "./class-sessions.api";
import { classSessionKeys } from "./class-sessions.keys";
import {
  ClassSessionListParams,
  UpdateClassSessionInput,
} from "./class-sessions.types";
import { useSelectedBranch } from "@/components/branch";

/** Lista paginada de sesiones de clase, con filtros opcionales. */
export function useClassSessions(params: ClassSessionListParams = {}) {
  const { selectedBranchId } = useSelectedBranch();
  const listParams: ClassSessionListParams = {
    ...params,
    branch_id: selectedBranchId,
  };
  return useQuery({
    queryKey: classSessionKeys.list(listParams),
    queryFn: () => classSessionsApi.list(listParams),
    placeholderData: keepPreviousData,
    enabled: selectedBranchId != null,
  });
}

/** Cancela o reasigna el instructor de una sesión puntual. */
export function useUpdateClassSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: UpdateClassSessionInput;
    }) => classSessionsApi.update(id, input),
    // Cancelar una sesión cancela sus inscripciones y devuelve las clases sueltas.
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classSessionKeys.all });
      queryClient.invalidateQueries({ queryKey: classEnrollmentKeys.all });
      queryClient.invalidateQueries({ queryKey: cashRegisterKeys.all });
    },
  });
}
