/**
 * Favorite Service
 * Servicio para gestionar canchas favoritas
 */

import { FavoriteCourtsRepositoryImpl } from "@/datasources/repositories/favorite_courts.repository.impl";

const repository = new FavoriteCourtsRepositoryImpl();

export const FavoriteService = {
  /**
   * Verifica si una cancha es favorita del usuario
   */
  isFavorite: async (userId: number, courtId: number): Promise<boolean> => {
    try {
      return await repository.isFavorite(userId, courtId);
    } catch (error) {
      console.error("Error checking favorite:", error);
      return false;
    }
  },

  /**
   * Agrega una cancha a favoritos
   */
  addFavorite: async (userId: number, courtId: number): Promise<void> => {
    try {
      await repository.add(userId, courtId);
    } catch (error) {
      console.error("Error adding favorite:", error);
      throw error;
    }
  },

  /**
   * Remueve una cancha de favoritos
   */
  removeFavorite: async (userId: number, courtId: number): Promise<void> => {
    try {
      await repository.remove(userId, courtId);
    } catch (error) {
      console.error("Error removing favorite:", error);
      throw error;
    }
  },

  /**
   * Alterna el estado de favorito (agregar/remover)
   */
  toggleFavorite: async (userId: number, courtId: number): Promise<boolean> => {
    try {
      const isFav = await repository.isFavorite(userId, courtId);
      if (isFav) {
        await repository.remove(userId, courtId);
        return false;
      } else {
        await repository.add(userId, courtId);
        return true;
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      throw error;
    }
  },

  /**
   * Obtiene el conteo de favoritos de una cancha
   */
  getFavoritesCount: async (courtId: number): Promise<number> => {
    try {
      const favorites = await repository.getByCourtId(courtId);
      return favorites.length;
    } catch (error) {
      console.error("Error getting favorites count:", error);
      return 0;
    }
  },
};
