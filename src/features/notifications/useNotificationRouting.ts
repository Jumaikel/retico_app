/**
 * Notification Routing Hook
 * Escucha las notificaciones tocadas y navega a la pantalla correspondiente
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import type { Subscription } from "expo-notifications";
import { useAuthStore } from "@/store/authStore";

/**
 * Hook que maneja la navegación cuando el usuario toca una notificación
 * Solo se activa si hay un usuario autenticado en el store
 */
export function useNotificationRouting() {
  const router = useRouter();
  const notificationListener = useRef<Subscription | undefined>(undefined);
  const [isReady, setIsReady] = useState(false);

  // Zustand con selector reactivo
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Esperar a que la app esté lista antes de activar el listener
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 1000); // Esperar 1 segundo después del montaje

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Solo activar el listener si:
    // 1. La app está lista
    // 2. Hay un usuario autenticado
    // 3. El usuario tiene datos completos
    if (!isReady || !isAuthenticated || !user?.id) {
      if (!isReady) {
        console.log("App no lista aún, esperando...");
      } else if (!isAuthenticated) {
        console.log("No hay usuario autenticado, listener desactivado");
      }
      return;
    }

    console.log("Activando listener de notificaciones para usuario:", user.id);

    // Escuchar cuando el usuario toca una notificación
    notificationListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        try {
          const data = response.notification.request.content.data;

          // Extraer información de routing
          const ntfId = data?.ntf_id;
          const entidad = data?.entidad as string | undefined;
          const entidadId = data?.entidad_id;
          const tipo = data?.tipo;

          console.log("Notificación tocada:", {
            ntfId,
            entidad,
            entidadId,
            tipo,
          });

          // Navegar según la entidad
          if (entidad && entidadId) {
            switch (entidad) {
              case "reserva":
              case "reservas":
                router.push(`/reservations/${entidadId}`);
                break;

              case "cancha":
              case "canchas":
                router.push(`/courts/${entidadId}`);
                break;

              case "reto":
              case "retos":
              case "propuesta":
              case "propuestas":
                router.push(`/proposals/${entidadId}`);
                break;

              case "mensaje":
              case "mensajes":
                router.push(`/messages/${entidadId}`);
                break;

              case "equipo":
              case "equipos":
                router.push(`/teams/${entidadId}`);
                break;

              default:
                // Fallback: ir al centro de notificaciones
                console.warn(`Entidad desconocida: ${entidad}`);
                router.push("/(app)/notifications");
                break;
            }
          } else {
            // Si no hay entidad, ir al centro de notificaciones
            router.push("/(app)/notifications");
          }
        } catch (error) {
          console.error("Error al procesar notificación:", error);
          // TODO: Reportar a Sentry
          // Fallback: ir al centro de notificaciones
          router.push("/(app)/notifications");
        }
      });

    // Cleanup
    return () => {
      if (notificationListener.current) {
        console.log("Removiendo listener de notificaciones");
        notificationListener.current.remove();
      }
    };
  }, [router, user, isAuthenticated, isReady]);
}
