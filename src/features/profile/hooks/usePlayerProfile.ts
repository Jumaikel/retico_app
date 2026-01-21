/**
 * usePlayerProfile Hook
 * Hook para manejar el perfil del jugador
 *
 * Estado actual: SOLO MOCKS (sin backend)
 * TODO: Conectar con servicios reales:
 * - useAuth() para obtener user
 * - useFavoriteSports() para deportes favoritos
 * - usePlayerStats() para conteos
 * - usePlayerRating() para rating
 */

import { useState, useEffect } from "react";
import type { User } from "@/types/entities/user.entity";
import {
  mockUser,
  mockFavoriteSports,
  mockTeams,
  mockReservations,
  mockMatchesCount,
  mockAchievementsNewCount,
  mockPlayerRating,
} from "../data/playerProfile.mock";

interface Sport {
  id: number;
  name: string;
}

interface PlayerProfileStats {
  reservations: number;
  teams: number;
  matches: number;
}

interface PlayerProfileData {
  user: User;
  fullName: string;
  initials: string;
  favoriteSports: Sport[];
  stats: PlayerProfileStats;
  ratingValue: number;
  memberSinceLabel: string;
  achievementsNewCount: number;
  loading: boolean;
  error: Error | null;
}

export function usePlayerProfile(): PlayerProfileData {
  const [loading] = useState(false);
  const [error] = useState<Error | null>(null);

  // TODO: Reemplazar con useEffect que llame servicios reales
  useEffect(() => {
    // Simular carga
    // setLoading(true);
    // await fetchUserProfile();
    // setLoading(false);
  }, []);

  // Derivar fullName desde User
  const fullName = `${mockUser.firstName} ${mockUser.lastName || ""}`.trim();

  // Derivar iniciales desde fullName
  const initials = fullName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Derivar label de "Miembro desde..."
  const memberSinceLabel = mockUser.registeredAt
    ? `Jugador desde ${new Date(mockUser.registeredAt).toLocaleDateString(
        "es-ES",
        {
          month: "long",
          year: "numeric",
        },
      )}`
    : "Jugador desde enero 2026";

  // Calcular stats desde mocks
  const stats: PlayerProfileStats = {
    reservations: mockReservations.length,
    teams: mockTeams.length,
    matches: mockMatchesCount,
  };

  return {
    user: mockUser,
    fullName,
    initials,
    favoriteSports: mockFavoriteSports,
    stats,
    ratingValue: mockPlayerRating,
    memberSinceLabel,
    achievementsNewCount: mockAchievementsNewCount,
    loading,
    error,
  };
}
