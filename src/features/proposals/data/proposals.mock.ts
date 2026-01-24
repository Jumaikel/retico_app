/**
 * Proposals Mock Data
 * Datos de ejemplo basados en las entidades reales del proyecto
 *
 * Based on entities: Reservation, User, Court, Sport, MatchApplication
 */

import type { User } from "@/types/entities/user.entity";
import type { Court } from "@/types/entities/court.entity";
import type { Sport } from "@/types/entities/sport.entity";
import { YesNo } from "@/types/enums";

// ============================================
// View Models para la UI
// ============================================

export type ProposalStatus = "open" | "closed" | "confirmed" | "cancelled";
export type ApplicationStatus = "pending" | "accepted" | "rejected";
export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export interface ProposalOrganizer {
  id: number;
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
  rating: number;
  matchesPlayed: number;
}

export interface ProposalParticipant {
  id: number;
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
  rating: number;
  matchesPlayed: number;
  applicationStatus: ApplicationStatus;
  appliedAt: string;
  phone?: string | null;
}

export interface ProposalLocation {
  courtId: number;
  courtName: string;
  address: string;
  latitude: number;
  longitude: number;
  pricePerHour: number;
}

export interface ProposalVM {
  id: number;
  // Reservation data
  date: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;
  // Status
  status: ProposalStatus;
  // Sport
  sport: Sport;
  // Location
  location: ProposalLocation;
  // Organizer
  organizer: ProposalOrganizer;
  // Match details
  format: string; // "Singles", "Dobles", "2v2", etc.
  playersNeeded: number;
  playersConfirmed: number;
  skillLevel: SkillLevel;
  description?: string;
  // Participants
  confirmedParticipants: ProposalParticipant[];
  pendingParticipants: ProposalParticipant[];
  // Meta
  createdAt: string;
}

// ============================================
// Mock Sports
// ============================================

export const mockSports: Sport[] = [
  { id: 1, name: "Tenis" },
  { id: 2, name: "Pádel" },
  { id: 3, name: "Fútbol 5" },
  { id: 4, name: "Básquetbol" },
  { id: 5, name: "Voleibol" },
];

// ============================================
// Mock Users
// ============================================

export const mockUsers: (User & { rating: number; matchesPlayed: number })[] = [
  {
    id: 1,
    firstName: "Carlos",
    lastName: "Rodríguez",
    email: "carlos@example.com",
    roleId: 2,
    profilePicture: "https://randomuser.me/api/portraits/men/32.jpg",
    phone: "+506 8888-1234",
    countryCode: "CR",
    rating: 4.5,
    matchesPlayed: 45,
  },
  {
    id: 2,
    firstName: "María",
    lastName: "González",
    email: "maria@example.com",
    roleId: 2,
    profilePicture: "https://randomuser.me/api/portraits/women/44.jpg",
    phone: "+506 8888-5678",
    countryCode: "CR",
    rating: 4.8,
    matchesPlayed: 62,
  },
  {
    id: 3,
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan@example.com",
    roleId: 2,
    profilePicture: "https://randomuser.me/api/portraits/men/52.jpg",
    phone: "+506 8888-9012",
    countryCode: "CR",
    rating: 4.2,
    matchesPlayed: 28,
  },
  {
    id: 4,
    firstName: "Ana",
    lastName: "Sánchez",
    email: "ana@example.com",
    roleId: 2,
    profilePicture: "https://randomuser.me/api/portraits/women/68.jpg",
    phone: "+506 8888-3456",
    countryCode: "CR",
    rating: 4.7,
    matchesPlayed: 53,
  },
  {
    id: 5,
    firstName: "Diego",
    lastName: "Martínez",
    email: "diego@example.com",
    roleId: 2,
    profilePicture: "https://randomuser.me/api/portraits/men/18.jpg",
    phone: "+506 8888-7890",
    countryCode: "CR",
    rating: 3.9,
    matchesPlayed: 15,
  },
];

// ============================================
// Mock Courts
// ============================================

export const mockCourts: Court[] = [
  {
    id: 1,
    name: "Club de Tenis Sabana",
    description: "Canchas de tenis profesionales con iluminación nocturna",
    address: "La Sabana, San José, Costa Rica",
    latitude: 9.9355,
    longitude: -84.1049,
    pricePerHour: 15000,
    countryCode: "CR",
    phone: "+506 2222-1234",
    sportId: 1,
    reputation: 4.6,
    active: YesNo.YES,
  },
  {
    id: 2,
    name: "Pádel Costa Rica",
    description: "Centro deportivo especializado en pádel",
    address: "Escazú, San José, Costa Rica",
    latitude: 9.9231,
    longitude: -84.1377,
    pricePerHour: 20000,
    countryCode: "CR",
    phone: "+506 2222-5678",
    sportId: 2,
    reputation: 4.8,
    active: YesNo.YES,
  },
  {
    id: 3,
    name: "Complejo Deportivo Municipal",
    description: "Canchas multiuso para diferentes deportes",
    address: "Santa Ana, San José, Costa Rica",
    latitude: 9.9294,
    longitude: -84.1826,
    pricePerHour: 12000,
    countryCode: "CR",
    phone: "+506 2222-9012",
    sportId: 3,
    reputation: 4.2,
    active: YesNo.YES,
  },
];

// ============================================
// Helper Functions
// ============================================

function getRandomFutureDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0];
}

function getTimeString(hour: number): string {
  return `${hour.toString().padStart(2, "0")}:00`;
}

function userToOrganizer(user: (typeof mockUsers)[0]): ProposalOrganizer {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture,
    rating: user.rating,
    matchesPlayed: user.matchesPlayed,
  };
}

function userToParticipant(
  user: (typeof mockUsers)[0],
  status: ApplicationStatus,
): ProposalParticipant {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName || "",
    profilePicture: user.profilePicture,
    rating: user.rating,
    matchesPlayed: user.matchesPlayed,
    applicationStatus: status,
    appliedAt: new Date().toISOString(),
    phone: user.phone,
  };
}

// ============================================
// Mock Proposals
// ============================================

export const mockProposals: ProposalVM[] = [
  {
    id: 1,
    date: getRandomFutureDate(2),
    startTime: getTimeString(9),
    endTime: getTimeString(11),
    pricePerHour: 15000,
    status: "open",
    sport: mockSports[0], // Tenis
    location: {
      courtId: mockCourts[0].id,
      courtName: mockCourts[0].name,
      address: mockCourts[0].address,
      latitude: mockCourts[0].latitude,
      longitude: mockCourts[0].longitude,
      pricePerHour: mockCourts[0].pricePerHour,
    },
    organizer: userToOrganizer(mockUsers[0]),
    format: "Singles",
    playersNeeded: 1,
    playersConfirmed: 0,
    skillLevel: "intermediate",
    description:
      "Busco rival para partido amistoso de tenis. Nivel intermedio-avanzado preferible. Traer pelotas propias.",
    confirmedParticipants: [],
    pendingParticipants: [
      userToParticipant(mockUsers[2], "pending"),
      userToParticipant(mockUsers[4], "pending"),
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    date: getRandomFutureDate(3),
    startTime: getTimeString(18),
    endTime: getTimeString(20),
    pricePerHour: 20000,
    status: "open",
    sport: mockSports[1], // Pádel
    location: {
      courtId: mockCourts[1].id,
      courtName: mockCourts[1].name,
      address: mockCourts[1].address,
      latitude: mockCourts[1].latitude,
      longitude: mockCourts[1].longitude,
      pricePerHour: mockCourts[1].pricePerHour,
    },
    organizer: userToOrganizer(mockUsers[1]),
    format: "Dobles",
    playersNeeded: 3,
    playersConfirmed: 1,
    skillLevel: "advanced",
    description:
      "Partido de pádel dobles. Necesitamos 3 jugadores más para completar. Nivel avanzado requerido.",
    confirmedParticipants: [userToParticipant(mockUsers[3], "accepted")],
    pendingParticipants: [userToParticipant(mockUsers[0], "pending")],
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    date: getRandomFutureDate(5),
    startTime: getTimeString(16),
    endTime: getTimeString(18),
    pricePerHour: 12000,
    status: "confirmed",
    sport: mockSports[2], // Fútbol 5
    location: {
      courtId: mockCourts[2].id,
      courtName: mockCourts[2].name,
      address: mockCourts[2].address,
      latitude: mockCourts[2].latitude,
      longitude: mockCourts[2].longitude,
      pricePerHour: mockCourts[2].pricePerHour,
    },
    organizer: userToOrganizer(mockUsers[2]),
    format: "5v5",
    playersNeeded: 9,
    playersConfirmed: 9,
    skillLevel: "intermediate",
    description:
      "Partidazo de fútbol 5 entre amigos. Buen nivel y buen ambiente garantizado.",
    confirmedParticipants: [
      userToParticipant(mockUsers[0], "accepted"),
      userToParticipant(mockUsers[1], "accepted"),
      userToParticipant(mockUsers[3], "accepted"),
      userToParticipant(mockUsers[4], "accepted"),
    ],
    pendingParticipants: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 4,
    date: getRandomFutureDate(1),
    startTime: getTimeString(7),
    endTime: getTimeString(9),
    pricePerHour: 15000,
    status: "open",
    sport: mockSports[0], // Tenis
    location: {
      courtId: mockCourts[0].id,
      courtName: mockCourts[0].name,
      address: mockCourts[0].address,
      latitude: mockCourts[0].latitude,
      longitude: mockCourts[0].longitude,
      pricePerHour: mockCourts[0].pricePerHour,
    },
    organizer: userToOrganizer(mockUsers[3]),
    format: "Singles",
    playersNeeded: 1,
    playersConfirmed: 0,
    skillLevel: "beginner",
    description:
      "Estoy aprendiendo tenis y busco alguien con quien practicar. Ambiente relajado y sin presión.",
    confirmedParticipants: [],
    pendingParticipants: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 5,
    date: getRandomFutureDate(7),
    startTime: getTimeString(20),
    endTime: getTimeString(22),
    pricePerHour: 20000,
    status: "open",
    sport: mockSports[1], // Pádel
    location: {
      courtId: mockCourts[1].id,
      courtName: mockCourts[1].name,
      address: mockCourts[1].address,
      latitude: mockCourts[1].latitude,
      longitude: mockCourts[1].longitude,
      pricePerHour: mockCourts[1].pricePerHour,
    },
    organizer: userToOrganizer(mockUsers[4]),
    format: "Dobles",
    playersNeeded: 3,
    playersConfirmed: 2,
    skillLevel: "expert",
    description:
      "Torneo amistoso de pádel. Buscamos jugadores competitivos para un buen partido nocturno.",
    confirmedParticipants: [
      userToParticipant(mockUsers[1], "accepted"),
      userToParticipant(mockUsers[2], "accepted"),
    ],
    pendingParticipants: [userToParticipant(mockUsers[0], "pending")],
    createdAt: new Date().toISOString(),
  },
];

// ============================================
// Filter Types
// ============================================

export type ProposalFilter = "all" | "open" | "my_proposals" | "applied";
export type SportFilter = number | "all";

export interface ProposalsFilters {
  status: ProposalFilter;
  sport: SportFilter;
  date?: string;
}

// ============================================
// Default Filters
// ============================================

export const defaultFilters: ProposalsFilters = {
  status: "all",
  sport: "all",
};
