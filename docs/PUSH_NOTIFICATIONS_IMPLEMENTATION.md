***REMOVED*** Sistema de Notificaciones Push - ReTico App

***REMOVED******REMOVED*** Descripción General

Sistema completo de notificaciones push usando Expo Notifications + Centro de notificaciones in-app integrado con Supabase.

***REMOVED******REMOVED*** Arquitectura

***REMOVED******REMOVED******REMOVED*** Base de Datos (Supabase)

- **`notificaciones`**: Tabla principal de notificaciones in-app
  - `ntf_id`: ID único
  - `ntf_usuario`: FK a `usuarios.usr_id`
  - `ntf_tipo`: Tipo de notificación
  - `ntf_entidad` / `ntf_entidad_id`: Para deep-linking
  - `ntf_titulo` / `ntf_cuerpo`: Contenido
  - `ntf_leido_en`: Timestamp cuando fue leída
  - `ntf_creado_en`: Timestamp de creación

- **`push_tokens`**: Tokens de Expo Push para cada usuario/dispositivo
  - `ptk_usuario`: FK a usuarios
  - `ptk_token`: ExponentPushToken[...]
  - `ptk_platform`: ios/android/web
  - `ptk_activo`: boolean
  
- **`push_queue`**: Cola de notificaciones push para Edge Function
  - Auto-populate con trigger al insertar en `notificaciones`

***REMOVED******REMOVED******REMOVED*** Módulos en la App

***REMOVED******REMOVED******REMOVED******REMOVED*** 1. Core Notifications (`src/features/notifications/`)

**`notificationHandler.ts`**
- Configura el comportamiento de notificaciones en foreground
- `shouldShowAlert`, `shouldPlaySound`, `shouldSetBadge` = true

**`registerForPush.ts`**
- Solicita permisos de notificaciones
- Configura canal Android
- Obtiene Expo Push Token usando el projectId de EAS
- Solo funciona en dispositivos reales

**`syncPushToken.ts`**
- Registra y sincroniza el token push con Supabase
- Upsert en `push_tokens` (evita duplicados)
- Llama a `registerForPushNotificationsAsync()`

**`useNotificationRouting.ts`**
- Hook que escucha cuando el usuario toca una notificación
- Navega según `entidad` y `entidad_id` en el payload:
  - `reserva` → `/reservations/:id`
  - `cancha` → `/courts/:id`
  - `reto/propuesta` → `/proposals/:id`
  - `mensaje` → `/messages/:id`
  - Fallback → `/notifications`

***REMOVED******REMOVED******REMOVED******REMOVED*** 2. Hooks React Query (`src/features/notifications/hooks/`)

**`useNotifications.ts`**
- `useNotifications(userId, options)`: Obtiene notificaciones paginadas
- `useUnreadNotificationsCount(userId)`: Contador de no leídas
- `useMarkAsRead(userId)`: Marca una notificación como leída (optimistic update)
- `useMarkAllAsRead(userId)`: Marca todas como leídas (optimistic update)

**`useNotificationsRealtime.ts`**
- Escucha cambios en tiempo real en la tabla `notificaciones`
- Filtra por `ntf_usuario`
- Invalida queries cuando llega una nueva notificación
- Auto-cleanup al desmontar

***REMOVED******REMOVED******REMOVED******REMOVED*** 3. Centro de Notificaciones

**Pantalla: `app/(app)/notifications/index.tsx`**
- Lista todas las notificaciones del usuario
- Muestra badge de "sin leer"
- Botón "Marcar todas como leídas"
- Pull-to-refresh
- Al tocar una notificación:
  - Se marca como leída automáticamente
  - Navega al detalle según entidad

***REMOVED******REMOVED******REMOVED******REMOVED*** 4. Integración UI

**Badge en ProfileScreen**
- Muestra contador de notificaciones no leídas en el item "Notificaciones"
- Componente: `NotificationBadge`
- Se actualiza en tiempo real

***REMOVED******REMOVED******REMOVED*** Datasources y Repositorios

**`notifications.datasource.ts`**
- `getByUserIdPaginated(userId, { limit, offset })`
- `countUnread(userId)`
- `markAsRead(notificationId, userId)`
- `markAllAsReadByUserId(userId)`

**`notifications.repository.impl.ts`**
- Implementa la interfaz `NotificationsRepository`
- Delega a `NotificationsDatasource`

**`push_tokens.datasource.ts` / `push_tokens.repository.impl.ts`**
- CRUD para tokens push
- Método `upsert` para evitar duplicados

***REMOVED******REMOVED*** Integración en el Layout Principal

**`app/_layout.tsx`**
1. Importa `notificationHandler` (se ejecuta al inicio)
2. Usa `useNotificationRouting()` para escuchar toques en notificaciones
3. Al detectar `user.id`, sincroniza el push token con `syncPushTokenToSupabase(user.id)`

***REMOVED******REMOVED*** Flujo de Funcionamiento

***REMOVED******REMOVED******REMOVED*** 1. Registro del Token Push

```
Usuario inicia sesión
  → authStore actualiza user.id
  → useEffect en _layout detecta user.id
  → syncPushTokenToSupabase(user.id)
    → registerForPushNotificationsAsync()
      → Solicita permisos
      → Obtiene ExponentPushToken
    → Upsert en push_tokens (Supabase)
```

***REMOVED******REMOVED******REMOVED*** 2. Envío de Notificación Push (Backend)

```
Sistema crea notificación
  → INSERT en tabla notificaciones
  → Trigger: fn_enqueue_push_from_notificacion
    → INSERT en push_queue
  → Edge Function (separada) lee push_queue
    → Envía push a Expo Push Service
    → Actualiza estado en push_queue
```

***REMOVED******REMOVED******REMOVED*** 3. Recepción en App

**Foreground (app abierta):**
```
Notificación llega
  → notificationHandler decide mostrarla
  → Usuario ve alert/banner
  → Realtime escucha INSERT en notificaciones
    → Invalida queries
    → Badge se actualiza
    → Lista se refresca
```

**Background/Killed:**
```
Usuario toca notificación
  → App abre
  → useNotificationRouting captura el evento
  → Lee data: { entidad, entidad_id, ntf_id }
  → Navega a la pantalla correcta
```

***REMOVED******REMOVED*** Pruebas Manuales

***REMOVED******REMOVED******REMOVED*** Requisitos

1. **Dispositivo real**: Push notifications no funcionan en simulador
2. **Build con dev-client o EAS**: 
   ```bash
   npx expo run:ios
   ***REMOVED*** o
   npx expo run:android
   ***REMOVED*** o usar EAS Build
   ```
3. **Project ID configurado**: Ya está en `app.json` → `extra.eas.projectId`

***REMOVED******REMOVED******REMOVED*** Pasos de Prueba

***REMOVED******REMOVED******REMOVED******REMOVED*** A) Verificar Registro de Token

1. Inicia sesión en la app
2. Revisa logs:
   ```
   Token push sincronizado correctamente para usuario: [ID]
   ```
3. En Supabase, verifica que existe el registro en `push_tokens`:
   ```sql
   SELECT * FROM public.push_tokens WHERE ptk_usuario = [USER_ID];
   ```

***REMOVED******REMOVED******REMOVED******REMOVED*** B) Crear Notificación Manual

En Supabase SQL Editor:
```sql
INSERT INTO public.notificaciones (
  ntf_usuario,
  ntf_tipo,
  ntf_titulo,
  ntf_cuerpo,
  ntf_entidad,
  ntf_entidad_id
) VALUES (
  [USER_ID],
  'TEST',
  'Prueba de Notificación',
  'Esta es una notificación de prueba',
  'reserva',
  123
);
```

**Resultados esperados:**
- En la app (si está abierta): Badge incrementa, aparece en centro de notificaciones
- Si Edge Function está activa: Recibes push notification

***REMOVED******REMOVED******REMOVED******REMOVED*** C) Probar Centro de Notificaciones

1. Navega a Perfil → Notificaciones
2. Verifica que aparece la notificación creada
3. Toca la notificación:
   - Se marca como leída (sin badge)
   - Intenta navegar a `/reservations/123`
4. Presiona "Marcar todas como leídas":
   - Badge desaparece
   - Todas pierden el indicador azul

***REMOVED******REMOVED******REMOVED******REMOVED*** D) Probar Deep-Linking

Con la app cerrada:
1. Envía una notificación push (con Edge Function)
2. Toca la notificación en el drawer
3. App debe abrir directamente en la pantalla correspondiente

***REMOVED******REMOVED******REMOVED*** Edge Function (Opcional)

Si quieres probar el envío real de push, necesitas crear una Edge Function en Supabase:

```typescript
// supabase/functions/send-push-notifications/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  // 1. Query push_queue WHERE psq_estado = 'PENDING'
  // 2. GROUP BY psq_usuario
  // 3. JOIN push_tokens WHERE ptk_activo = true
  // 4. Para cada usuario:
  //    - Batch notifications
  //    - POST a https://exp.host/--/api/v2/push/send
  // 5. Update psq_estado = 'SENT' o 'FAILED'
  
  return new Response("OK")
})
```

Ejecutar con cron cada minuto o triggereada por webhook.

***REMOVED******REMOVED*** Troubleshooting

***REMOVED******REMOVED******REMOVED*** No se registra el token

- **Causa**: No es dispositivo real
- **Solución**: Usa dispositivo físico o build con expo-dev-client

***REMOVED******REMOVED******REMOVED*** No llega push notification

- **Causa 1**: Edge Function no está corriendo
- **Solución**: Implementar Edge Function
- **Causa 2**: Token expirado o inválido
- **Solución**: Limpiar `push_tokens` y volver a registrar

***REMOVED******REMOVED******REMOVED*** Badge no se actualiza

- **Causa**: Realtime no conectado
- **Solución**: Verifica logs, confirma que Supabase Realtime esté habilitado en el proyecto

***REMOVED******REMOVED******REMOVED*** Error de navegación

- **Causa**: Rutas no existen
- **Solución**: Verificar que las rutas en `useNotificationRouting` coincidan con tu estructura

***REMOVED******REMOVED*** Extensiones Futuras

- [ ] Agregar preferencias de notificaciones (silenciar, tipos)
- [ ] Soporte para notificaciones programadas
- [ ] Rich notifications con imágenes
- [ ] Categorías de notificaciones (iOS)
- [ ] Sonidos personalizados
- [ ] Notificaciones agrupadas
- [ ] Analytics de engagement

***REMOVED******REMOVED*** Dependencias Agregadas

```json
{
  "expo-notifications": "~1.0.10",
  "expo-device": "~8.0.9"
}
```

***REMOVED******REMOVED*** Configuración en app.json

```json
{
  "notification": {
    "icon": "./assets/icono_app.png",
    "color": "***REMOVED***14B8A6"
  },
  "plugins": [
    ["expo-notifications", {
      "icon": "./assets/icono_app.png",
      "color": "***REMOVED***14B8A6"
    }]
  ],
  "extra": {
    "eas": {
      "projectId": "0bf822c9-13d0-43a7-adc2-fcde6003a122"
    }
  }
}
```

***REMOVED******REMOVED*** Comandos para Instalar

```bash
***REMOVED*** Instalar nuevas dependencias
npm install

***REMOVED*** O con yarn
yarn install

***REMOVED*** Rebuild del proyecto
npx expo prebuild --clean

***REMOVED*** Correr en dispositivo
npx expo run:ios
***REMOVED*** o
npx expo run:android
```

---

**Nota**: Este sistema está listo para producción una vez que implementes la Edge Function para envío real de push. Por ahora, las notificaciones in-app funcionan completamente.
