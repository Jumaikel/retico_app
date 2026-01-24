/**
 * useCourtDetail Hook
 * Hook para cargar los detalles completos de una cancha
 */

import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { CourtRatingsRepositoryImpl } from "@/datasources/repositories/court_ratings.repository.impl";
import { CourtCommentsRepositoryImpl } from "@/datasources/repositories/court_comments.repository.impl";
import { ReservationsRepositoryImpl } from "@/datasources/repositories/reservations.repository.impl";
import { UsersRepositoryImpl } from "@/datasources/repositories/users.repository.impl";
import { useAuthStore } from "@/store/authStore";
import { courtService } from "../services/CourtService";
import type { Court } from "@/types/entities/court.entity";
import type { CourtImage } from "@/types/entities/court_image.entity";
import type { CourtSchedule } from "@/types/entities/court_schedule.entity";
import type { CourtRating } from "@/types/entities/court_rating.entity";
import type { CourtComment } from "@/types/entities/court_comment.entity";
import type { Reservation } from "@/types/entities/reservation.entity";
import type { User } from "@/types/entities/user.entity";
import type { YesNo } from "@/types/enums/UserRole";

const ratingsRepo = new CourtRatingsRepositoryImpl();
const commentsRepo = new CourtCommentsRepositoryImpl();
const reservationsRepo = new ReservationsRepositoryImpl();
const usersRepo = new UsersRepositoryImpl();

export interface CommentWithUser extends CourtComment {
  user?: User | null;
}

interface CourtDetailData {
  court: Court;
  images: CourtImage[];
  schedules: CourtSchedule[];
  ratings: CourtRating[];
  ratingAverage: number | null;
  comments: CommentWithUser[];
  userComment: CourtComment | null;
  userRating: CourtRating | null;
}

export function useCourtDetail(courtId: number | null) {
  const currentUser = useAuthStore((state) => state.user);
  const [data, setData] = useState<CourtDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCourtDetail = useCallback(async () => {
    if (!courtId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Cargar cancha con imágenes y horarios
      const courtData = await courtService.getCourtWithDetails(courtId);

      // Cargar ratings y comentarios en paralelo
      const [ratings, ratingAverage, comments] = await Promise.all([
        ratingsRepo.getByCourtId(courtId),
        ratingsRepo.getAverageByCourtId(courtId),
        commentsRepo.getByCourtId(courtId),
      ]);

      // Cargar información de usuarios para comentarios no anónimos
      const commentsWithUsers: CommentWithUser[] = await Promise.all(
        comments.map(async (comment) => {
          // Si es anónimo o no tiene userId, no cargar usuario
          if (comment.anonymous === "SI" || !comment.userId) {
            return { ...comment, user: null };
          }

          // Cargar información del usuario
          try {
            const user = await usersRepo.getById(comment.userId);
            return { ...comment, user };
          } catch (err) {
            console.error(`Error loading user ${comment.userId}:`, err);
            return { ...comment, user: null };
          }
        }),
      );

      // Buscar si el usuario actual ya tiene un comentario
      const userComment = currentUser
        ? comments.find((c) => c.userId === currentUser.id) || null
        : null;

      // Si el usuario tiene comentario, buscar su rating por fecha similar
      let userRating: CourtRating | null = null;
      if (userComment && currentUser) {
        userRating =
          ratings.find(
            (r) =>
              r.userId === currentUser.id &&
              r.date &&
              userComment.date &&
              // Comparar solo fecha y hora (ignorar segundos/milisegundos)
              new Date(r.date).toISOString().substring(0, 16) ===
                new Date(userComment.date).toISOString().substring(0, 16),
          ) || null;
      }

      setData({
        ...courtData,
        ratings,
        ratingAverage,
        comments: commentsWithUsers,
        userComment,
        userRating,
      });
    } catch (err) {
      console.error("Error loading court detail:", err);
      setError("No se pudo cargar la cancha");
    } finally {
      setLoading(false);
    }
  }, [courtId, currentUser]);

  useEffect(() => {
    loadCourtDetail();
  }, [loadCourtDetail]);

  /**
   * Crear un nuevo comentario con su calificación
   */
  const createComment = useCallback(
    async (text: string, anonymous: YesNo, rating: number) => {
      if (!courtId || !currentUser) return;

      try {
        setSubmitting(true);

        // Crear comentario
        const newComment = await commentsRepo.create({
          text,
          anonymous,
          courtId,
          userId: currentUser.id,
        });

        // Crear calificación con la misma fecha que el comentario
        await ratingsRepo.create({
          rating,
          courtId,
          userId: currentUser.id,
        });

        // Recargar datos
        await loadCourtDetail();

        Alert.alert("Éxito", "Comentario publicado correctamente");
      } catch (err) {
        console.error("Error creating comment:", err);
        Alert.alert("Error", "No se pudo publicar el comentario");
      } finally {
        setSubmitting(false);
      }
    },
    [courtId, currentUser, loadCourtDetail],
  );

  /**
   * Actualizar comentario existente y su calificación
   */
  const updateComment = useCallback(
    async (
      commentId: number,
      text: string,
      anonymous: YesNo,
      rating: number,
    ) => {
      if (!currentUser) return;

      try {
        setSubmitting(true);

        // Actualizar comentario
        await commentsRepo.update(commentId, {
          text,
          anonymous,
        });

        // Buscar y actualizar la calificación asociada
        // Buscar el rating del usuario para esta cancha
        const userRatingData = data?.userRating;
        if (userRatingData) {
          await ratingsRepo.update(userRatingData.id, {
            rating,
          });
        }

        // Recargar datos
        await loadCourtDetail();

        Alert.alert("Éxito", "Comentario actualizado correctamente");
      } catch (err) {
        console.error("Error updating comment:", err);
        Alert.alert("Error", "No se pudo actualizar el comentario");
      } finally {
        setSubmitting(false);
      }
    },
    [currentUser, data?.userRating, loadCourtDetail],
  );

  /**
   * Eliminar comentario y su calificación
   */
  const deleteComment = useCallback(
    async (commentId: number) => {
      Alert.alert(
        "Eliminar comentario",
        "¿Estás seguro de que deseas eliminar tu comentario?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Eliminar",
            style: "destructive",
            onPress: async () => {
              try {
                setSubmitting(true);

                // Eliminar comentario
                await commentsRepo.delete(commentId);

                // Eliminar la calificación asociada si existe
                const userRatingData = data?.userRating;
                if (userRatingData) {
                  await ratingsRepo.delete(userRatingData.id);
                }

                // Recargar datos
                await loadCourtDetail();

                Alert.alert("Éxito", "Comentario eliminado correctamente");
              } catch (err) {
                console.error("Error deleting comment:", err);
                Alert.alert("Error", "No se pudo eliminar el comentario");
              } finally {
                setSubmitting(false);
              }
            },
          },
        ],
      );
    },
    [data?.userRating, loadCourtDetail],
  );

  return {
    court: data?.court,
    images: data?.images ?? [],
    schedules: data?.schedules ?? [],
    ratings: data?.ratings ?? [],
    ratingAverage: data?.ratingAverage,
    comments: data?.comments ?? [],
    userComment: data?.userComment || null,
    userRating: data?.userRating || null,
    loading,
    error,
    submitting,
    refetch: loadCourtDetail,
    createComment,
    updateComment,
    deleteComment,
    getReservationsByDate: async (date: string): Promise<Reservation[]> => {
      if (!courtId) return [];
      try {
        return await reservationsRepo.getByDate(date, courtId);
      } catch (err) {
        console.error("Error loading reservations:", err);
        return [];
      }
    },
  };
}
