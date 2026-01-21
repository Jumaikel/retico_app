/**
 * usePlayerTeamDetail Hook
 * Hook para detalle de equipo
 */

import { useEffect } from "react";
import type { Team } from "@/types/entities/team.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import {
  mockTeams,
  mockSports,
  mockTeamMetadata,
  mockTeamRatings,
  mockTeamPlayers,
  mockUsers,
  mockPlayerPositions,
  mockMatches,
  mockReservations,
  mockReservationTeams,
  type MockMatch,
} from "../data/teams.mock";

export interface TeamMember {
  userId: number;
  fullName: string;
  initials: string;
  rating: number;
  matchesPlayed: number;
  position: string;
  isAdmin: boolean;
}

export interface TeamStats {
  members: number;
  wins: number;
  rating: number;
  matchesPlayed: number;
  losses: number;
  draws: number;
}

export interface TeamDetailData {
  team: Team | null;
  sportId: number;
  sportName: string;
  emoji: string;
  stats: TeamStats;
  members: TeamMember[];
  matches: MockMatch[];
  reservations: Reservation[];
  loading: boolean;
  error: Error | null;
}

export function usePlayerTeamDetail(teamId: number): TeamDetailData {
  // const [loading, setLoading] = useState(false);
  // const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // TODO: Conectar con servicios reales
    // setLoading(true);
    // await fetchTeamDetail(teamId);
    // setLoading(false);
  }, [teamId]);

  const team = mockTeams.find((t) => t.id === teamId) || null;

  if (!team) {
    return {
      team: null,
      sportId: 0,
      sportName: "",
      emoji: "",
      stats: {
        members: 0,
        wins: 0,
        rating: 0,
        matchesPlayed: 0,
        losses: 0,
        draws: 0,
      },
      members: [],
      matches: [],
      reservations: [],
      loading: false,
      error: new Error("Team not found"),
    };
  }

  const metadata = mockTeamMetadata[teamId as keyof typeof mockTeamMetadata];
  const sport = mockSports.find((s) => s.id === metadata?.sportId);
  const rating = mockTeamRatings.find((r) => r.teamId === teamId)?.rating || 0;

  // Construir miembros
  const teamPlayerRecords = mockTeamPlayers.filter(
    (tp) => tp.teamId === teamId,
  );
  const members: TeamMember[] = teamPlayerRecords.map((tp, index) => {
    const user = mockUsers.find((u) => u.id === tp.playerId);
    const positionData = mockPlayerPositions[tp.playerId]?.find(
      (p) => p.teamId === teamId,
    );

    if (!user) {
      return {
        userId: tp.playerId,
        fullName: "Usuario Desconocido",
        initials: "UD",
        rating: 0,
        matchesPlayed: 0,
        position: "Sin posición",
        isAdmin: false,
      };
    }

    const fullName = `${user.firstName} ${user.lastName || ""}`.trim();
    const initials =
      `${user.firstName[0]}${user.lastName?.[0] || ""}`.toUpperCase();

    return {
      userId: user.id,
      fullName,
      initials,
      rating: 4.0 + Math.random() * 0.5,
      matchesPlayed: 10 + Math.floor(Math.random() * 15),
      position: positionData?.position || "Sin posición",
      isAdmin: index === 0, // Primer miembro es admin
    };
  });

  // Filtrar partidos del equipo
  const teamMatches = mockMatches.filter((m) => m.teamId === teamId);

  // Filtrar reservas del equipo
  const teamReservationIds = mockReservationTeams
    .filter((rt) => rt.teamId === teamId)
    .map((rt) => rt.reservationId);
  const teamReservations = mockReservations.filter((r) =>
    teamReservationIds.includes(r.id),
  );

  const stats: TeamStats = {
    members: members.length,
    wins: metadata?.wins || 0,
    rating,
    matchesPlayed: metadata?.matchesPlayed || 0,
    losses: metadata?.losses || 0,
    draws: metadata?.draws || 0,
  };

  return {
    team,
    sportId: metadata?.sportId || 0,
    sportName: sport?.name || "Desconocido",
    emoji: metadata?.emoji || "⚽",
    stats,
    members,
    matches: teamMatches,
    reservations: teamReservations,
    loading: false,
    error: null,
  };
}
