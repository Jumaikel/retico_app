/**
 * usePlayerSubscription Hook
 * Hook para obtener la suscripción activa del jugador con React Query
 */

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { ProfileService } from "../services/profile.service";
import type { SubscriptionViewModel } from "../schemas/profile.schema";

export const PLAYER_SUBSCRIPTION_QUERY_KEY = "player-subscription";

interface UsePlayerSubscriptionResult {
  data: SubscriptionViewModel | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function usePlayerSubscription(): UsePlayerSubscriptionResult {
  const { user } = useAuthStore();
  const userId = user?.id;

  const { data, isLoading, error, refetch } = useQuery<
    SubscriptionViewModel,
    Error
  >({
    queryKey: [PLAYER_SUBSCRIPTION_QUERY_KEY, userId],
    queryFn: async () => {
      if (!userId) throw new Error("Usuario no autenticado");
      return ProfileService.getMySubscription(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 10, // 10 minutos
  });

  return {
    data: data ?? null,
    isLoading,
    error: error ?? null,
    refetch,
  };
}
