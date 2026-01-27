/**
 * useCreateReservation Hook
 * Hook para manejar la creación de reservas y retos desde la pantalla de detalle de cancha
 */

import { useState } from "react";
import { Alert } from "react-native";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { ChallengesRepositoryImpl } from "@/datasources/repositories/challenges.repository.impl";
import { ReservationStatus } from "@/types/enums/ReservationStatus";
import { ChallengeStatus } from "@/types/enums/ChallengeStatus";
import { YesNo } from "@/types/enums/UserRole";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Challenge } from "@/types/entities/challenge.entity";

const reservationsRepo = new ReservationsRepositoryImpl();
const challengesRepo = new ChallengesRepositoryImpl();

export interface CreateReservationParams {
  courtId: number;
  bookerId: number;
  date: string; // ISO format YYYY-MM-DD
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  pricePerHour: number;
  comment?: string;
  needsRival: boolean;
  challengeData?: {
    maxPlayers: number;
    message: string;
    confirmedPlayers: number;
  };
}

export interface CreateReservationResult {
  reservation: Reservation;
  challenge?: Challenge;
}

export function useCreateReservation() {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Calcula la hora de fin basado en la hora de inicio
   * Ya no se usa si se pasa endTime directamente
   */
  const calculateEndTime = (startTime: string): string => {
    const [hours, minutes] = startTime.split(":").map(Number);
    const endHours = hours + 1;
    return `${endHours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:00`;
  };

  /**
   * Convierte formato HH:MM a HH:MM:SS
   */
  const formatTimeToDb = (time: string): string => {
    if (time.split(":").length === 3) return time;
    return `${time}:00`;
  };

  /**
   * Calcula la fecha de expiración del reto (24 horas desde ahora)
   */
  const calculateChallengeExpiresAt = (): string => {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    return expiresAt.toISOString();
  };

  /**
   * Crea una reserva y opcionalmente un reto
   */
  const createReservation = async (
    params: CreateReservationParams,
  ): Promise<CreateReservationResult | null> => {
    setCreating(true);
    setError(null);

    try {
      // 1. Si necesita rival, primero crear el reto
      let challenge: Challenge | undefined;

      if (params.needsRival && params.challengeData) {
        const challengePayload: Omit<Challenge, "id"> = {
          status: ChallengeStatus.OPEN,
          maxPlayers: params.challengeData.maxPlayers,
          confirmedPlayers: params.challengeData.confirmedPlayers,
          expiresAt: calculateChallengeExpiresAt(),
          message: params.challengeData.message,
        };

        challenge = await challengesRepo.create(challengePayload);
      }

      // 2. Crear la reserva
      // Si endTime viene vacío o igual a startTime, calcularlo
      const finalEndTime = !params.endTime || params.endTime === params.startTime 
        ? calculateEndTime(params.startTime)
        : params.endTime;

      const reservationPayload: Omit<Reservation, "id"> = {
        date: params.date,
        startTime: formatTimeToDb(params.startTime),
        endTime: formatTimeToDb(finalEndTime),
        status: ReservationStatus.PENDING,
        pricePerHour: params.pricePerHour,
        payment: null,
        needsOpponent: params.needsRival ? YesNo.YES : YesNo.NO,
        comment: params.comment || null,
        bookerId: params.bookerId,
        courtId: params.courtId,
        challengeId: challenge?.id || null,
      };

      const reservation = await reservationsRepo.create(reservationPayload);

      return {
        reservation,
        challenge,
      };
    } catch (err) {
      console.error("Error creating reservation:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Error al crear la reserva. Por favor intenta nuevamente.";
      setError(errorMessage);

      Alert.alert("Error", errorMessage);
      return null;
    } finally {
      setCreating(false);
    }
  };

  return {
    createReservation,
    creating,
    error,
  };
}
