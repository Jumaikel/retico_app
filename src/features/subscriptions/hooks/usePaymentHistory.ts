/**
 * usePaymentHistory Hook
 */

import { useQuery } from "@tanstack/react-query";
import { getPaymentHistory } from "../services";

export function usePaymentHistory(userId: number | undefined, limit = 10) {
  return useQuery({
    queryKey: ["payment-history", userId, limit],
    queryFn: () => {
      if (!userId) throw new Error("User ID required");
      return getPaymentHistory(userId, limit);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}
