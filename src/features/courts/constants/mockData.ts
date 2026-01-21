/**
 * Courts Feature - Mock Data
 * Datos de ejemplo para desarrollo
 */

import type { Court, YesNo, CourtStatus } from "../types";

const YES = "SI" as YesNo;
const NO = "NO" as YesNo;

const STATUS_APPROVED = "ACTIVA" as CourtStatus;
const STATUS_PENDING = "INACTIVA" as CourtStatus;
const STATUS_SUSPENDED = "SUSPENDIDA_POR_PLAN" as CourtStatus;

export const mockCourts: Court[] = [
  {
    id: 1,
    name: "Cancha La Sabana ***REMOVED***1",
    description: "Césped sintético, iluminación LED, parqueo y vestidores.",
    address: "La Sabana, San José, Costa Rica",
    latitude: 9.9369,
    longitude: -84.1036,
    pricePerHour: 22000,
    active: YES,
    reputation: 4.6,
    countryCode: "CR",
    phone: "+506 2222-1111",
    status: STATUS_APPROVED,
    visibleOnMap: YES,
    blockReservations: NO,
    sportId: 1,
    adminId: 10,
  },
  {
    id: 2,
    name: "Polideportivo Escazú",
    description: "Cancha techada, ideal para torneos y eventos.",
    address: "Escazú Centro, San José, Costa Rica",
    latitude: 9.9213,
    longitude: -84.1408,
    pricePerHour: 18000,
    active: YES,
    reputation: 4.2,
    countryCode: "CR",
    phone: "+506 2222-2222",
    status: STATUS_APPROVED,
    visibleOnMap: YES,
    blockReservations: NO,
    sportId: 2,
    adminId: 10,
  },
  {
    id: 3,
    name: "Arena Rohrmoser",
    description: "Superficie profesional, redes y marcaje oficial.",
    address: "Rohrmoser, San José, Costa Rica",
    latitude: 9.9419,
    longitude: -84.1195,
    pricePerHour: 15000,
    active: NO,
    reputation: 3.9,
    countryCode: "CR",
    phone: "+506 2222-3333",
    status: STATUS_SUSPENDED,
    visibleOnMap: YES,
    blockReservations: YES,
    sportId: 3,
    adminId: 11,
  },
  {
    id: 4,
    name: "Canchas Lindora",
    description: "Tenis con iluminación nocturna y acceso controlado.",
    address: "Lindora, Santa Ana, San José, Costa Rica",
    latitude: 9.9385,
    longitude: -84.1927,
    pricePerHour: 20000,
    active: YES,
    reputation: 4.8,
    countryCode: "CR",
    phone: "+506 2222-4444",
    status: STATUS_APPROVED,
    visibleOnMap: YES,
    blockReservations: NO,
    sportId: 4,
    adminId: 12,
  },
  {
    id: 5,
    name: "Complejo Belén Center",
    description: "Pádel premium, alquiler de palas, área social.",
    address: "Belén, Heredia, Costa Rica",
    latitude: 9.9757,
    longitude: -84.1877,
    pricePerHour: 28000,
    active: YES,
    reputation: 4.4,
    countryCode: "CR",
    phone: "+506 2222-5555",
    status: STATUS_PENDING,
    visibleOnMap: NO,
    blockReservations: NO,
    sportId: 5,
    adminId: 12,
  },
];
