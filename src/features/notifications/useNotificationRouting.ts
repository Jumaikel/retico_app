/**
 * Notification Routing Hook
 * Escucha las notificaciones tocadas y navega a la pantalla correspondiente
 */

import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import type { Subscription } from "expo-notifications";

/**
 * Hook que maneja la navegación cuando el usuario toca una notificación
 */
export function useNotificationRouting() {
  const router = useRouter();
  const notificationListener = useRef<Subscription>();

  useEffect(() => {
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
        Notifications.removeNotificationSubscription(
          notificationListener.current,
        );
      }
    };
  }, [router]);
}
