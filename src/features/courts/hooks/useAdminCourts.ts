/**
 * useAdminCourts Hook
 * Hook para gestionar las canchas del administrador
 */

import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { CourtsRepositoryImpl } from "@/datasources/repositories/courts.repository.impl";
import { useAuthStore } from "@/store/authStore";
import type { Court } from "@/types/entities/court.entity";
import type { YesNo } from "@/types/enums/UserRole";

const courtsRepo = new CourtsRepositoryImpl();

export function useAdminCourts() {
  const user = useAuthStore((state) => state.user);
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Cargar canchas del administrador
   */
  const loadCourts = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await courtsRepo.getByAdminId(user.id);
      setCourts(data);
    } catch (err) {
      console.error("Error loading courts:", err);
      setError("No se pudieron cargar las canchas");
      Alert.alert(
        "Error",
        "No se pudieron cargar las canchas. Por favor intenta de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  /**
   * Activar o desactivar una cancha
   */
  const toggleCourtStatus = useCallback(
    async (courtId: number) => {
      try {
        const court = courts.find((c) => c.id === courtId);
        if (!court) return;

        const newStatus: YesNo = (court.active === "SI" ? "NO" : "SI") as YesNo;

        // Optimistic update
        setCourts((prev) =>
          prev.map((c) => (c.id === courtId ? { ...c, active: newStatus } : c)),
        );

        // Update in backend
        await courtsRepo.update(courtId, { active: newStatus });

        Alert.alert(
          "Éxito",
          `Cancha ${newStatus === "SI" ? "activada" : "desactivada"} correctamente`,
        );
      } catch (err) {
        console.error("Error toggling court status:", err);

        // Revert optimistic update
        await loadCourts();

        Alert.alert(
          "Error",
          "No se pudo cambiar el estado de la cancha. Por favor intenta de nuevo.",
        );
      }
    },
    [courts, loadCourts],
  );

  /**
   * Eliminar una cancha
   */
  const deleteCourt = useCallback(
    async (courtId: number) => {
      Alert.alert(
        "Confirmar eliminación",
        "¿Estás seguro de que deseas eliminar esta cancha? Esta acción no se puede deshacer.",
        [
          {
            text: "Cancelar",
            style: "cancel",
          },
          {
            text: "Eliminar",
            style: "destructive",
            onPress: async () => {
              try {
                // Optimistic update
                setCourts((prev) => prev.filter((c) => c.id !== courtId));

                // Delete from backend
                await courtsRepo.delete(courtId);

                Alert.alert("Éxito", "Cancha eliminada correctamente");
              } catch (err) {
                console.error("Error deleting court:", err);

                // Revert optimistic update
                await loadCourts();

                Alert.alert(
                  "Error",
                  "No se pudo eliminar la cancha. Por favor intenta de nuevo.",
                );
              }
            },
          },
        ],
      );
    },
    [loadCourts],
  );

  /**
   * Calcular estadísticas
   */
  const stats = {
    total: courts.length,
    active: courts.filter((c) => c.active === "SI").length,
    inactive: courts.filter((c) => c.active === "NO").length,
  };

  // Cargar canchas al montar el componente o cuando cambie el usuario
  useEffect(() => {
    loadCourts();
  }, [loadCourts]);

  return {
    courts,
    loading,
    error,
    stats,
    refetch: loadCourts,
    toggleCourtStatus,
    deleteCourt,
  };
}
