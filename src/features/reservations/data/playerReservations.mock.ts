/**
 * Mock Data - Player Reservations
 * ViewModels listos para UI
 * TODO: Conectar con backend real
 */

import type {
  PlayerReservationListItem,
  PlayerReservationDetail,
  CourtsAvailabilityListItem,
  Sport,
  ReservationFilters,
} from "../types/player-reservation.types";

export const mockPlayerReservations: PlayerReservationListItem[] = [
  {
    id: "1",
    courtName: "Cancha Fútbol La Sabana",
    courtId: "court-001",
    sportName: "Fútbol",
    dateISO: "2026-01-25",
    startTime: "18:00",
    endTime: "19:00",
    totalPaidCents: 1500000,
    status: "confirmed",
  },
  {
    id: "2",
    courtName: "Cancha Basket Indoor",
    courtId: "court-002",
    sportName: "Baloncesto",
    dateISO: "2026-01-27",
    startTime: "20:00",
    endTime: "21:00",
    totalPaidCents: 1200000,
    status: "pending",
    needsRival: true,
    interestedTeamsCount: 3,
  },
  {
    id: "3",
    courtName: "Club Tenis Premium",
    courtId: "court-003",
    sportName: "Tenis",
    dateISO: "2026-01-15",
    startTime: "16:00",
    endTime: "17:00",
    totalPaidCents: 1800000,
    status: "completed",
  },
  {
    id: "4",
    courtName: "Cancha Vóleibol Centro",
    courtId: "court-004",
    sportName: "Vóleibol",
    dateISO: "2025-12-28",
    startTime: "19:00",
    endTime: "20:00",
    totalPaidCents: 900000,
    status: "completed",
  },
  {
    id: "5",
    courtName: "Pádel Club San José",
    courtId: "court-005",
    sportName: "Pádel",
    dateISO: "2026-01-30",
    startTime: "17:30",
    endTime: "18:30",
    totalPaidCents: 1400000,
    status: "confirmed",
  },
];

export const mockReservationDetails: Record<string, PlayerReservationDetail> = {
  "1": {
    ...mockPlayerReservations[0],
    courtLocationText: "Parque La Sabana, San José",
    bookingCode: "REF-000001",
    cancellationPolicy: {
      freeCancelHours: 24,
      lateCancelFeePercent: 50,
    },
    contactTarget: {
      phone: "+506 8888-8888",
      whatsapp: "+50688888888",
    },
  },
  "2": {
    ...mockPlayerReservations[1],
    courtLocationText: "Centro Deportivo Indoor, Escazú",
    bookingCode: "REF-000002",
    cancellationPolicy: {
      freeCancelHours: 12,
      lateCancelFeePercent: 30,
    },
  },
  "3": {
    ...mockPlayerReservations[2],
    courtLocationText: "Club Tenis Premium, Santa Ana",
    bookingCode: "REF-000003",
  },
  "4": {
    ...mockPlayerReservations[3],
    courtLocationText: "Polideportivo Central, San José",
    bookingCode: "REF-000004",
  },
  "5": {
    ...mockPlayerReservations[4],
    courtLocationText: "Pádel Club San José, Curridabat",
    bookingCode: "REF-000005",
    cancellationPolicy: {
      freeCancelHours: 24,
      lateCancelFeePercent: 50,
    },
  },
};

export const mockSports: Sport[] = [
  { id: 1, name: "Fútbol" },
  { id: 2, name: "Baloncesto" },
  { id: 3, name: "Tenis" },
  { id: 4, name: "Vóleibol" },
  { id: 5, name: "Pádel" },
];

export const mockAvailableCourts: CourtsAvailabilityListItem[] = [
  {
    id: "court-001",
    name: "Cancha Fútbol La Sabana",
    sportName: "Fútbol",
    location: "Parque La Sabana, San José",
    pricePerHour: 15000,
    rating: 4.8,
    availableSlots: [
      { start: "08:00", end: "09:00" },
      { start: "10:00", end: "11:00" },
      { start: "14:00", end: "15:00" },
      { start: "18:00", end: "19:00" },
    ],
  },
  {
    id: "court-002",
    name: "Cancha Basket Indoor",
    sportName: "Baloncesto",
    location: "Centro Deportivo, Escazú",
    pricePerHour: 12000,
    rating: 4.5,
    availableSlots: [
      { start: "09:00", end: "10:00" },
      { start: "11:00", end: "12:00" },
      { start: "16:00", end: "17:00" },
    ],
  },
  {
    id: "court-003",
    name: "Club Tenis Premium",
    sportName: "Tenis",
    location: "Santa Ana",
    pricePerHour: 18000,
    rating: 4.9,
    availableSlots: [
      { start: "07:00", end: "08:00" },
      { start: "15:00", end: "16:00" },
      { start: "17:00", end: "18:00" },
    ],
  },
];

/**
 * Simulated API methods
 */
export const PlayerReservationsAPI = {
  async getAll(): Promise<PlayerReservationListItem[]> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return mockPlayerReservations;
  },

  async getById(id: string): Promise<PlayerReservationDetail | null> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockReservationDetails[id] || null;
  },

  async cancel(id: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return true;
  },

  async getSports(): Promise<Sport[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return mockSports;
  },

  async getAvailableCourts(
    _filters: ReservationFilters,
  ): Promise<CourtsAvailabilityListItem[]> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return mockAvailableCourts;
  },

  async createReservation(
    _data: Record<string, unknown>,
  ): Promise<{ success: boolean; id: string }> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { success: true, id: `REF-${Date.now()}` };
  },
};
