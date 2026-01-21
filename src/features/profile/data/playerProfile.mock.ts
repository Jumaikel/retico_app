/**
 * Mock Data - Player Profile
 * Basado en entidades reales del dominio
 * TODO: Conectar con backend real
 */

import type { User } from "@/types/entities/user.entity";

interface Sport {
  id: number;
  name: string;
}

interface Team {
  id: number;
  name: string;
  active: "SI" | "NO";
  reputation: number;
}

interface Reservation {
  id: number;
  date: string;
  status: "PENDIENTE" | "ACEPTADA" | "RECHAZADA" | "CANCELADA";
}

export const mockUser: User = {
  id: 1,
  authUid: "mock-auth-uid-123",
  firstName: "Juan",
  lastName: "Pérez",
  email: "juan.perez@email.com",
  phone: "8888-8888",
  countryCode: "+506",
  profilePicture: null,
  registeredAt: "2026-01-01T00:00:00Z",
  active: "SI",
  roleId: 2, // 2 = PLAYER
};

export const mockFavoriteSports: Sport[] = [
  { id: 1, name: "Fútbol" },
  { id: 2, name: "Baloncesto" },
  { id: 3, name: "Tenis" },
];

export const mockTeams: Team[] = [
  {
    id: 1,
    name: "Los Tigres FC",
    active: "SI",
    reputation: 85,
  },
  {
    id: 2,
    name: "Baloncesto Pro",
    active: "SI",
    reputation: 78,
  },
];

export const mockReservations: Reservation[] = [
  {
    id: 1,
    date: "2026-01-20",
    status: "ACEPTADA",
  },
  {
    id: 2,
    date: "2026-01-22",
    status: "ACEPTADA",
  },
];

export const mockMatchesCount = 8;
export const mockAchievementsNewCount = 3;
export const mockPlayerRating = 4.5;
