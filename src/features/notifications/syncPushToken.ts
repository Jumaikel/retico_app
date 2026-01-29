/**
 * Sync Push Token to Supabase
 * Guarda o actualiza el token push en la base de datos
 */

import { Platform } from "react-native";
import { registerForPushNotificationsAsync } from "./registerForPush";
import { PushTokensRepositoryImpl } from "@/datasources/repositories/push_tokens.repository.impl";
import type { Platform as PlatformType } from "@/types/enums";

const pushTokensRepo = new PushTokensRepositoryImpl();

/**
 * Sincroniza el token push con Supabase
 * @param usrId - ID del usuario en la tabla usuarios
 */
export async function syncPushTokenToSupabase(usrId: number): Promise<void> {
  try {
    // Obtener el token
    const token = await registerForPushNotificationsAsync();

    if (!token) {
      console.warn(
        "No se pudo obtener el token push, omitiendo sincronización",
      );
      return;
    }

    // Mapear plataforma de React Native a nuestro enum
    const platform: PlatformType = Platform.OS as PlatformType;

    // Upsert en push_tokens
    await pushTokensRepo.upsert({
      userId: usrId,
      token,
      platform,
      deviceId: null, // Opcional: podría agregarse un deviceId único
      active: true,
      lastUsedAt: new Date().toISOString(),
    });

    console.log("Token push sincronizado correctamente para usuario:", usrId);
  } catch (error) {
    console.error("Error al sincronizar token push:", error);
    // TODO: Reportar a Sentry
    // No lanzamos el error para no interrumpir el flujo de la app
  }
}
