/**
 * usePlayerTeamsList Hook
 * Hook para lista de equipos del jugador
 */

import { useEffect } from "react";
import type { Team } from "@/types/entities/team.entity";
import type { Sport } from "@/types/entities/sport.entity";
import {
  mockTeams,
  mockTeamPlayers,
  mockTeamRatings,
  mockTeamMetadata,
  mockSports,
} from "../data/teams.mock";

export interface TeamWithStats extends Team {
  sportId: number;
  sportName: string;
  emoji: string;
  membersCount: number;
  wins: number;
  rating: number;
}

interface PlayerTeamsListData {
  teams: TeamWithStats[];
  sports: Sport[];
  loading: boolean;
  error: Error | null;
}

export function usePlayerTeamsList(): PlayerTeamsListData {
  // const [loading, setLoading] = useState(false);
  // const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // TODO: Conectar con servicios reales
    // setLoading(true);
    // await fetchTeams();
    // setLoading(false);
  }, []);

  // Enriquecer teams con stats
  const teamsWithStats: TeamWithStats[] = mockTeams.map((team) => {
    const metadata = mockTeamMetadata[team.id as keyof typeof mockTeamMetadata];
    const sport = mockSports.find((s) => s.id === metadata?.sportId);
    const membersCount = mockTeamPlayers.filter(
      (tp) => tp.teamId === team.id,
    ).length;
    const rating =
      mockTeamRatings.find((r) => r.teamId === team.id)?.rating || 0;

    return {
      ...team,
      sportId: metadata?.sportId || 1,
      sportName: sport?.name || "Desconocido",
      emoji: metadata?.emoji || "⚽",
      membersCount,
      wins: metadata?.wins || 0,
      rating,
    };
  });

  return {
    teams: teamsWithStats,
    sports: mockSports,
    loading: false,
    error: null,
  };
}
