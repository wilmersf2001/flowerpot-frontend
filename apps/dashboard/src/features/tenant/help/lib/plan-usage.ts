import { useQuery } from "@tanstack/react-query";
import { apiClient, unwrapEnvelope } from "@repo/api-client";
import { useHasPermission } from "@/features/tenant/auth";

export const PLAN_USAGE_PERMISSION = "subscription.view";

export interface PlanFeature {
  key: string;
  label: string;
  /** false = aún no existe: se muestra "Próximamente". */
  available: boolean;
}

export interface PlanUsage {
  subscription: {
    plan: string;
    status: string;
    is_trial: boolean;
    ends_at: string | null;
    days_remaining: number;
    price: number;
    currency: string;
  } | null;
  usage: {
    branches: { used: number; max: number | null };
    members: { used: number; max: number | null };
  };
  features: PlanFeature[];
  plans: {
    id: number;
    name: string;
    description: string | null;
    price: number;
    currency: string;
    billing_period: string;
    max_locations: number;
    max_members: number;
    features: PlanFeature[];
    is_current: boolean;
  }[];
}

/** Plan contratado, uso de sedes y socios, y los demás planes (solo el dueño). */
export function usePlanUsage() {
  const hasPermission = useHasPermission();
  return useQuery({
    queryKey: ["plan-usage"],
    queryFn: async () => {
      const { data } = await apiClient.get<unknown>("/plan-usage");
      return unwrapEnvelope<PlanUsage>(data);
    },
    enabled: hasPermission(PLAN_USAGE_PERMISSION),
  });
}
