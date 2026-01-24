/**
 * usePlayerProfile Hook
 * Hook para manejar el perfil del jugador conectado a backend real
 */

import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { ProfileService } from "../services/profile.service";
import type {
  UserProfile,
  UpdateProfilePayload,
} from "../schemas/profile.schema";

// Query keys
export const PLAYER_PROFILE_QUERY_KEY = "player-profile";
export const PLAYER_SUBSCRIPTION_QUERY_KEY = "player-subscription";

interface PlayerProfileStats {
  reservations: number;
  teams: number;
  matches: number;
}

interface PlayerProfileData {
  user: UserProfile | null;
  fullName: string;
  initials: string;
  stats: PlayerProfileStats;
  ratingValue: number;
  memberSinceLabel: string;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function usePlayerProfile(): PlayerProfileData {
  const { user: authUser } = useAuthStore();
  const userId = authUser?.id;

  // Query para obtener perfil
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery<UserProfile, Error>({
    queryKey: [PLAYER_PROFILE_QUERY_KEY, userId],
    queryFn: async () => {
      if (!userId) throw new Error("Usuario no autenticado");
      return ProfileService.getMyProfile(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });

  // Derivar fullName
  const fullName = useMemo(() => {
    if (!user) return "";
    return `${user.firstName} ${user.lastName || ""}`.trim();
  }, [user]);

  // Derivar iniciales
  const initials = useMemo(() => {
    if (!fullName) return "??";
    return fullName
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [fullName]);

  // Derivar memberSince
  const memberSinceLabel = useMemo(() => {
    if (!user?.registeredAt) return "Jugador";
    const date = new Date(user.registeredAt);
    return `Jugador desde ${date.toLocaleDateString("es-ES", {
      month: "long",
      year: "numeric",
    })}`;
  }, [user?.registeredAt]);

  // Stats placeholder (no hay tablas de stats en el SQL actual)
  // TODO: Implementar cuando existan las tablas correspondientes
  const stats: PlayerProfileStats = {
    reservations: 0,
    teams: 0,
    matches: 0,
  };

  // Rating placeholder (no hay tabla calificaciones_jugador vinculada al perfil actual)
  // La tabla existe pero no tiene una query de promedio implementada
  const ratingValue = 0;

  return {
    user: user ?? null,
    fullName,
    initials,
    stats,
    ratingValue,
    memberSinceLabel,
    isLoading,
    error: error ?? null,
    refetch,
  };
}

/**
 * Hook para actualizar el perfil del jugador
 */
export function useUpdatePlayerProfile() {
  const queryClient = useQueryClient();
  const { user: authUser, setUser } = useAuthStore();
  const userId = authUser?.id;

  return useMutation<UserProfile, Error, UpdateProfilePayload>({
    mutationFn: async (payload: UpdateProfilePayload) => {
      if (!userId) throw new Error("Usuario no autenticado");
      return ProfileService.updateMyProfile(userId, payload);
    },
    onSuccess: (updatedUser) => {
      // Invalidar query de perfil
      queryClient.invalidateQueries({
        queryKey: [PLAYER_PROFILE_QUERY_KEY, userId],
      });

      // Actualizar el store de auth con los nuevos datos
      if (authUser) {
        setUser({
          ...authUser,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName ?? null,
          phone: updatedUser.phone ?? null,
          countryCode: updatedUser.countryCode ?? null,
        });
      }
    },
  });
}
