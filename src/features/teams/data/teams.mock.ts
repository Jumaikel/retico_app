/**
 * Teams Module - Mock Data
 * Datos mock basados en entidades del proyecto
 */

import type { Team } from "@/types/entities/team.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type { User } from "@/types/entities/user.entity";
import type { TeamPlayer } from "@/types/entities/team_player.entity";
import type { TeamRating } from "@/types/entities/team_rating.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { ReservationTeam } from "@/types/entities/reservation_team.entity";
import { ReservationStatus } from "@/types/enums/ReservationStatus";

// Sports mock
export const mockSports: Sport[] = [
  { id: 1, name: "Fútbol" },
  { id: 2, name: "Baloncesto" },
  { id: 3, name: "Tenis" },
  { id: 4, name: "Vóleibol" },
  { id: 5, name: "Pádel" },
];

// Teams mock
export const mockTeams: Team[] = [
  {
    id: 1,
    name: "Los Tigres FC",
    active: "SI",
    createdAt: "2025-06-15T00:00:00Z",
    reputation: 85,
    creatorId: 1,
  },
  {
    id: 2,
    name: "Basket Warriors",
    active: "SI",
    createdAt: "2025-08-20T00:00:00Z",
    reputation: 78,
    creatorId: 2,
  },
];

// Metadata extendida (no está en DB pero es útil para UI)
export const mockTeamMetadata: Record<
  number,
  {
    sportId: number;
    emoji: string;
    wins: number;
    losses: number;
    draws: number;
    matchesPlayed: number;
  }
> = {
  1: {
    sportId: 1,
    emoji: "⚽",
    wins: 12,
    losses: 3,
    draws: 2,
    matchesPlayed: 17,
  },
  2: {
    sportId: 2,
    emoji: "🏀",
    wins: 8,
    losses: 5,
    draws: 1,
    matchesPlayed: 14,
  },
};

// Users mock
export const mockUsers: User[] = [
  {
    id: 1,
    authUid: "user-1",
    firstName: "Carlos",
    lastName: "Mora",
    email: "carlos.mora@email.com",
    phone: "8888-1111",
    profilePicture: null,
    registeredAt: "2025-01-01T00:00:00Z",
    active: "SI",
    roleId: 2,
  },
  {
    id: 2,
    authUid: "user-2",
    firstName: "Ana",
    lastName: "Rodríguez",
    email: "ana.rodriguez@email.com",
    phone: "8888-2222",
    profilePicture: null,
    registeredAt: "2025-02-01T00:00:00Z",
    active: "SI",
    roleId: 2,
  },
  {
    id: 3,
    authUid: "user-3",
    firstName: "Pedro",
    lastName: "Sánchez",
    email: "pedro.sanchez@email.com",
    phone: "8888-3333",
    profilePicture: null,
    registeredAt: "2025-03-01T00:00:00Z",
    active: "SI",
    roleId: 2,
  },
  {
    id: 4,
    authUid: "user-4",
    firstName: "María",
    lastName: "López",
    email: "maria.lopez@email.com",
    phone: "8888-4444",
    profilePicture: null,
    registeredAt: "2025-04-01T00:00:00Z",
    active: "SI",
    roleId: 2,
  },
  {
    id: 5,
    authUid: "user-5",
    firstName: "Luis",
    lastName: "González",
    email: "luis.gonzalez@email.com",
    phone: "8888-5555",
    profilePicture: null,
    registeredAt: "2025-05-01T00:00:00Z",
    active: "SI",
    roleId: 2,
  },
];

// Team players mock
export const mockTeamPlayers: TeamPlayer[] = [
  // Team 1 members
  {
    playerId: 1,
    teamId: 1,
    joinedAt: "2025-06-15T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 2,
    teamId: 1,
    joinedAt: "2025-06-16T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 3,
    teamId: 1,
    joinedAt: "2025-06-17T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 4,
    teamId: 1,
    joinedAt: "2025-06-18T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 5,
    teamId: 1,
    joinedAt: "2025-06-19T00:00:00Z",
    status: "ACEPTADO",
  },
  // Team 2 members
  {
    playerId: 2,
    teamId: 2,
    joinedAt: "2025-08-20T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 3,
    teamId: 2,
    joinedAt: "2025-08-21T00:00:00Z",
    status: "ACEPTADO",
  },
  {
    playerId: 4,
    teamId: 2,
    joinedAt: "2025-08-22T00:00:00Z",
    status: "ACEPTADO",
  },
];

// Team ratings mock
export const mockTeamRatings: TeamRating[] = [
  { id: 1, rating: 4.5, date: "2026-01-15T00:00:00Z", teamId: 1 },
  { id: 2, rating: 4.2, date: "2026-01-16T00:00:00Z", teamId: 2 },
];

// Player positions (metadata adicional)
export const mockPlayerPositions: Record<
  number,
  { teamId: number; position: string }[]
> = {
  1: [{ teamId: 1, position: "Delantero" }],
  2: [
    { teamId: 1, position: "Mediocampista" },
    { teamId: 2, position: "Escolta" },
  ],
  3: [
    { teamId: 1, position: "Defensa" },
    { teamId: 2, position: "Alero" },
  ],
  4: [
    { teamId: 1, position: "Portero" },
    { teamId: 2, position: "Pívot" },
  ],
  5: [{ teamId: 1, position: "Defensa" }],
};

// Matches mock (simplificado para historial)
export interface MockMatch {
  id: number;
  teamId: number;
  opponent: string;
  date: string;
  result: "win" | "loss" | "draw";
  score: string;
}

export const mockMatches: MockMatch[] = [
  {
    id: 1,
    teamId: 1,
    opponent: "Los Leones",
    date: "2026-01-10",
    result: "win",
    score: "3-1",
  },
  {
    id: 2,
    teamId: 1,
    opponent: "Las Águilas",
    date: "2026-01-08",
    result: "loss",
    score: "1-2",
  },
  {
    id: 3,
    teamId: 2,
    opponent: "Los Halcones",
    date: "2026-01-12",
    result: "win",
    score: "85-78",
  },
];

// Reservations mock (simplificado)
export const mockReservations: Reservation[] = [
  {
    id: 1,
    date: "2026-01-25",
    startTime: "18:00",
    endTime: "19:00",
    status: ReservationStatus.ACCEPTED,
    pricePerHour: 5000,
    needsOpponent: "NO",
    courtId: 1,
    bookerId: 1,
    createdAt: "2026-01-20T00:00:00Z",
  },
  {
    id: 2,
    date: "2026-01-27",
    startTime: "19:00",
    endTime: "20:00",
    status: ReservationStatus.ACCEPTED,
    pricePerHour: 5500,
    needsOpponent: "NO",
    courtId: 2,
    bookerId: 2,
    createdAt: "2026-01-21T00:00:00Z",
  },
];

export const mockReservationTeams: ReservationTeam[] = [
  { reservationId: 1, teamId: 1, present: "SI" },
  { reservationId: 2, teamId: 2, present: "SI" },
];
