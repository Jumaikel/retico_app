/**
 * useReservationFullDetail Hook
 * Hook para obtener los detalles completos de una reservación
 * incluyendo información del usuario, cancha, deporte y challenge si existe
 */

import { useState, useEffect } from "react";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { SportsRepositoryImpl } from "@/datasources/repositories/sports.repository.impl";
import { ChallengesRepositoryImpl } from "@/datasources/repositories/challenges.repository.impl";
import { PlayerRatingsRepositoryImpl } from "@/datasources/repositories/player_ratings.repository.impl";
import { CourtRatingsRepositoryImpl } from "@/datasources/repositories/court_ratings.repository.impl";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { Court } from "@/types/entities/court.entity";
import type { User } from "@/types/entities/user.entity";
import type { Sport } from "@/types/entities/sport.entity";
import type { Challenge } from "@/types/entities/challenge.entity";

const reservationsRepo = new ReservationsRepositoryImpl();
const courtsRepo = new CourtsRepositoryImpl();
const usersRepo = new UsersRepositoryImpl();
const sportsRepo = new SportsRepositoryImpl();
const challengesRepo = new ChallengesRepositoryImpl();
const playerRatingsRepo = new PlayerRatingsRepositoryImpl();
const courtRatingsRepo = new CourtRatingsRepositoryImpl();

export interface ReservationFullDetail {
  reservation: Reservation;
  court: Court;
  booker: User;
  sport: Sport;
  challenge?: Challenge;
  playerRating?: number | null;
  courtRating?: number | null;
}

export function useReservationFullDetail(reservationId?: string | number) {
  const [data, setData] = useState<ReservationFullDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reservationId) {
      setData(null);
      return;
    }

    const loadReservationDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const id =
          typeof reservationId === "string"
            ? parseInt(reservationId, 10)
            : reservationId;

        // Cargar reservación
        const reservation = await reservationsRepo.getById(id);

        // Cargar datos relacionados en paralelo
        const [court, booker, sport, challenge, playerRatings, courtRating] =
          await Promise.all([
            courtsRepo.getById(reservation.courtId),
            usersRepo.getById(reservation.bookerId),
            // Primero obtenemos la cancha para obtener el sportId
            courtsRepo
              .getById(reservation.courtId)
              .then((c) => sportsRepo.getById(c.sportId)),
            // Cargar challenge solo si existe
            reservation.challengeId
              ? challengesRepo
                  .getById(reservation.challengeId)
                  .catch(() => null)
              : Promise.resolve(null),
            // Cargar calificaciones del jugador
            playerRatingsRepo
              .getByUserId(reservation.bookerId)
              .catch(() => []),
            // Cargar calificación promedio de la cancha
            courtRatingsRepo
              .getAverageByCourtId(reservation.courtId)
              .catch(() => null),
          ]);

        // Calcular calificación promedio del jugador
        const playerRating =
          playerRatings.length > 0
            ? playerRatings.reduce((sum, r) => sum + r.rating, 0) /
              playerRatings.length
            : null;

        setData({
          reservation,
          court,
          booker,
          sport,
          challenge: challenge ?? undefined,
          playerRating,
          courtRating,
        });
      } catch (err) {
        console.error("Error loading reservation details:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Error al cargar los detalles de la reservación",
        );
        setData(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadReservationDetails();
  }, [reservationId]);

  const refresh = async () => {
    if (!reservationId) return;

    const id =
      typeof reservationId === "string"
        ? parseInt(reservationId, 10)
        : reservationId;

    setIsLoading(true);
    setError(null);

    try {
      const reservation = await reservationsRepo.getById(id);
      const [court, booker, sport, challenge, playerRatings, courtRating] =
        await Promise.all([
          courtsRepo.getById(reservation.courtId),
          usersRepo.getById(reservation.bookerId),
          courtsRepo
            .getById(reservation.courtId)
            .then((c) => sportsRepo.getById(c.sportId)),
          reservation.challengeId
            ? challengesRepo.getById(reservation.challengeId).catch(() => null)
            : Promise.resolve(null),
          playerRatingsRepo
            .getByUserId(reservation.bookerId)
            .catch(() => []),
          courtRatingsRepo
            .getAverageByCourtId(reservation.courtId)
            .catch(() => null),
        ]);

      const playerRating =
        playerRatings.length > 0
          ? playerRatings.reduce((sum, r) => sum + r.rating, 0) /
            playerRatings.length
          : null;

      setData({
        reservation,
        court,
        booker,
        sport,
        challenge: challenge ?? undefined,
        playerRating,
        courtRating,
      });
    } catch (err) {
      console.error("Error refreshing reservation details:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Error al refrescar los detalles de la reservación",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    data,
    isLoading,
    error,
    refresh,
  };
}
