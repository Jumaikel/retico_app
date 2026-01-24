/**
 * Court Detail - Mock Data
 * Datos de ejemplo para la vista de detalle de canchas
 */

import type { Court } from "../types";
import { YesNo, CourtStatus } from "@/types";
import type { CourtImage, CourtRating, TimeSlot } from "../types/courtDetail";

// Mock courts by ID
export const mockCourtById: Record<number, Court> = {
  1: {
    id: 1,
    name: "Cancha La Sabana ***REMOVED***1",
    description: "Césped sintético, iluminación LED, parqueo y vestidores.",
    address: "La Sabana, San José, Costa Rica",
    latitude: 9.9369,
    longitude: -84.1036,
    pricePerHour: 22000,
    active: YesNo.YES,
    reputation: 4.6,
    countryCode: "CR",
    phone: "+506 2222-1111",
    status: CourtStatus.ACTIVE,
    visibleOnMap: YesNo.YES,
    blockReservations: YesNo.NO,
    sportId: 1,
    adminId: 10,
  },
  2: {
    id: 2,
    name: "Polideportivo Escazú",
    description: "Cancha techada, ideal para torneos y eventos.",
    address: "Escazú Centro, San José, Costa Rica",
    latitude: 9.9213,
    longitude: -84.1408,
    pricePerHour: 18000,
    active: YesNo.YES,
    reputation: 4.2,
    countryCode: "CR",
    phone: "+506 2222-2222",
    status: CourtStatus.ACTIVE,
    visibleOnMap: YesNo.YES,
    blockReservations: YesNo.NO,
    sportId: 2,
    adminId: 10,
  },
  3: {
    id: 3,
    name: "Arena Rohrmoser",
    description: "Superficie profesional, redes y marcaje oficial.",
    address: "Rohrmoser, San José, Costa Rica",
    latitude: 9.9419,
    longitude: -84.1195,
    pricePerHour: 15000,
    active: YesNo.NO,
    reputation: 3.9,
    countryCode: "CR",
    phone: "+506 2222-3333",
    status: CourtStatus.SUSPENDED_BY_PLAN,
    visibleOnMap: YesNo.YES,
    blockReservations: YesNo.YES,
    sportId: 3,
    adminId: 11,
  },
};

// Mock court images
export const mockCourtImagesByCourtId: Record<number, CourtImage[]> = {
  1: [
    {
      id: 11,
      courtId: 1,
      url: "https://images.unsplash.com/photo-1641029185333-7ed62a19d5f0",
      name: "principal",
    },
    {
      id: 12,
      courtId: 1,
      url: "https://images.unsplash.com/photo-1710378844976-93a6538671ef",
      name: "vista 2",
    },
    {
      id: 13,
      courtId: 1,
      url: "https://images.unsplash.com/photo-1766675122854-28fc70f50132",
      name: "vista 3",
    },
  ],
  2: [
    {
      id: 21,
      courtId: 2,
      url: "https://images.unsplash.com/photo-1519861531473-9200262188bf",
      name: "principal",
    },
  ],
  3: [
    {
      id: 31,
      courtId: 3,
      url: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff",
      name: "principal",
    },
  ],
};

// Mock ratings
export const mockRatingsByCourtId: Record<number, CourtRating[]> = {
  1: [
    { id: 100, courtId: 1, rating: 5, date: "2026-01-15" },
    { id: 101, courtId: 1, rating: 4, date: "2026-01-10" },
    { id: 102, courtId: 1, rating: 5, date: "2026-01-08" },
    { id: 103, courtId: 1, rating: 4, date: "2026-01-02" },
  ],
  2: [
    { id: 200, courtId: 2, rating: 4, date: "2026-01-18" },
    { id: 201, courtId: 2, rating: 4, date: "2026-01-12" },
    { id: 202, courtId: 2, rating: 5, date: "2026-01-05" },
  ],
  3: [
    { id: 300, courtId: 3, rating: 4, date: "2026-01-14" },
    { id: 301, courtId: 3, rating: 3, date: "2026-01-09" },
  ],
};

// Mock time slots
export const mockTimeSlots: TimeSlot[] = [
  { time: "08:00", available: true },
  { time: "09:00", available: true },
  { time: "10:00", available: false },
  { time: "11:00", available: true },
  { time: "14:00", available: true },
  { time: "15:00", available: true },
  { time: "16:00", available: false },
  { time: "17:00", available: true },
  { time: "18:00", available: true },
  { time: "19:00", available: true },
  { time: "20:00", available: false },
];
