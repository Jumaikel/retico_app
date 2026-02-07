/**
 * Notification Handler
 * Configura cómo se mostrarán las notificaciones cuando la app está en foreground
 */

import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Exportar por si se necesita acceder al handler
export default Notifications.setNotificationHandler;
