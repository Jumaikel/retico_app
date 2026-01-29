/**
 * Register for Push Notifications
 * Solicita permisos y obtiene el Expo Push Token
 */

import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Registra el dispositivo para recibir notificaciones push
 * @returns Expo Push Token o null si no se pudo obtener
 */
export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  try {
    // Solo funciona en dispositivos reales
    if (!Device.isDevice) {
      console.warn(
        "Las notificaciones push solo funcionan en dispositivos reales",
      );
      return null;
    }

    // Solicitar permisos
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.warn("Permisos de notificación denegados");
      return null;
    }

    // Android: configurar canal de notificaciones
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "***REMOVED***14B8A6",
      });
    }

    // Obtener el Project ID de EAS
    // Intentar desde diferentes fuentes según la configuración de Expo
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ||
      Constants.easConfig?.projectId ||
      "0bf822c9-13d0-43a7-adc2-fcde6003a122"; // Fallback al ID existente en app.json

    if (!projectId) {
      console.error("No se encontró el Project ID de EAS en la configuración");
      return null;
    }

    // Obtener el token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return tokenData.data;
  } catch (error) {
    console.error("Error al registrar para push notifications:", error);
    // TODO: Reportar a Sentry
    return null;
  }
}
