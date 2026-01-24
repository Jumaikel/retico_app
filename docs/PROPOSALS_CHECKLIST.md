***REMOVED*** Proposals Module - Implementation Checklist

**Fecha de implementación inicial (PR1):** 2025-01-22  
**Actualización PR2:** 2025-01-23  
**Desarrollador:** GitHub Copilot  
**Status:** ✅ PR1 Completado + ✅ PR2 Completado

---

***REMOVED******REMOVED*** 📋 Resumen de Cambios

Este documento resume los cambios realizados para implementar las tareas de ALTA PRIORIDAD identificadas en `PROPOSALS_ANALYSIS.md`.

---

***REMOVED******REMOVED*** ✅ PR1 - Tareas Completadas (Base Supabase)

***REMOVED******REMOVED******REMOVED*** 1. Reemplazar mocks con integración Supabase

- [x] Creado `ProposalsService` centralizado (`src/features/proposals/services/proposals.service.ts`)
- [x] Integración con datasources existentes:
  - `ChallengesDatasource`
  - `MatchApplicationsDatasource`
  - `ReservationsDatasource`
  - `CourtsDatasource`
  - `SportsDatasource`
  - `UsersDatasource`
- [x] Eliminadas llamadas directas a Supabase desde pantallas

***REMOVED******REMOVED******REMOVED*** 2. Manejo de expiración (`rto_expira_en`)

- [x] Función `isExpired(expiresAt)` en `proposalRules.ts`
- [x] Función `isExpiringSoon(expiresAt, thresholdHours)` en `proposalMappers.ts`
- [x] Función `calculateDefaultExpiration(date, time)` - 24h antes del partido
- [x] Campo `isExpired` en ViewModels
- [x] Campo `isExpiringSoon` en ViewModels para indicador visual
- [x] Filtro `hideExpired` habilitado en `ProposalFiltersSchema`
- [x] Bloqueo de postulaciones en propuestas expiradas (`canUserApply`)
- [x] Indicadores visuales en `ProposalCard` (badges "Expirado" y "Expira pronto")

***REMOVED******REMOVED******REMOVED*** 3. Transiciones de estado OPEN → FULL

- [x] Función `shouldTransitionToFull(maxPlayers, confirmedCount)` en `proposalRules.ts`
- [x] Función `getStatusAfterAccept(currentStatus, maxPlayers, newConfirmedCount)`
- [x] Actualización automática en `acceptApplication()` del service
- [x] Validación de cupos antes de aceptar en `canAcceptApplication()`

***REMOVED******REMOVED******REMOVED*** 4. Validación de cupos al aceptar postulaciones

- [x] Verificación de cupos disponibles en `canAcceptApplication()`
- [x] Función `calculateAvailableSlots(maxPlayers, confirmedCount)`
- [x] Error descriptivo cuando no hay cupos: "No hay cupos disponibles"

***REMOVED******REMOVED******REMOVED*** 5. Integridad Reservation ↔ Challenge (1:1)

- [x] Creación atómica en `ProposalsService.create()`:
  1. Crear reserva con datos del formulario
  2. Crear challenge con `rto_reserva_id`
  3. Actualizar reserva con `rsv_reto` (foreign key)
- [x] Validación de reserva existente en `getDetail()`

***REMOVED******REMOVED******REMOVED*** 6. Limpieza de campos UI sin soporte en BD

- [x] Eliminado `skillLevel` de formularios y componentes
- [x] Eliminado `format` de formularios (inferido de `maxPlayers`)
- [x] `description` mapeado a `rto_mensaje` (mensaje del challenge)
- [x] Función `inferFormatFromMaxPlayers()` para UI

---

***REMOVED******REMOVED*** ✅ PR2 - Production Hardening (Completado)

***REMOVED******REMOVED******REMOVED*** A. Robustez

***REMOVED******REMOVED******REMOVED******REMOVED*** A.1 Atomicidad y Rollback en `create()`

- [x] `ProposalsService.create()` envuelto en try/catch
- [x] Rollback automático: si falla la reserva, elimina el challenge creado
- [x] Función `safeDelete()` para rollback sin excepciones
- [x] Logging de errores de rollback

***REMOVED******REMOVED******REMOVED******REMOVED*** A.2 Paginación en `getList()`

- [x] Añadidos parámetros `page` y `pageSize` a `ProposalsService.getList()`
- [x] Interface `PaginationParams` con valores por defecto
- [x] Respuesta incluye `page`, `pageSize`, `total`, `hasMore`
- [x] Hook `useProposalsList` migrado a `useInfiniteQuery`
- [x] ProposalsScreen con infinite scroll (`onEndReached`)
- [x] Indicador de carga en footer al paginar

***REMOVED******REMOVED******REMOVED*** B. Integraciones

***REMOVED******REMOVED******REMOVED******REMOVED*** B.1 Push Notifications (Estado de Postulación)

- [x] Creado `src/features/proposals/services/notifications.service.ts`
- [x] `notifyApplicationAccepted()` - notifica al postulante cuando es aceptado
- [x] `notifyApplicationRejected()` - notifica al postulante cuando es rechazado
- [x] `notifyApplicationCancelled()` - notifica al organizador cuando se cancela postulación
- [x] `notifyNewApplication()` - notifica al organizador cuando alguien postula
- [x] Usa `NotificationsDatasource.create()` existente
- [x] Integración en mutations: `apply()`, `cancelApplication()`, `acceptApplication()`, `rejectApplication()`

***REMOVED******REMOVED******REMOVED******REMOVED*** B.2 Filtro por Geolocalización

- [x] Creado `src/features/proposals/utils/geo.ts`:
  - `calculateDistance()` - Fórmula de Haversine
  - `filterByDistance()` - Filtra items por radio
  - `sortByDistance()` - Ordena por cercanía
  - `addDistanceToItems()` - Añade campo `distance` a items
  - `DISTANCE_FILTER_OPTIONS` - [5km, 10km, 25km, 50km]
- [x] Creado `src/features/proposals/hooks/useLocation.ts`:
  - Importación condicional de `expo-location` (graceful degradation)
  - Manejo de permisos (request/check)
  - Estados: `location`, `permissionStatus`, `isAvailable`
  - Funciones: `requestLocation()`, `refreshLocation()`
- [x] `ProposalsService.getList()` acepta `GeoFilterParams`:
  - `userLocation: Coordinates`
  - `radiusKm: number`
- [x] Propuestas mapeadas incluyen `courtLatitude`, `courtLongitude`
- [x] `FilterChips` actualizado con chips de distancia:
  - Toggle "Cerca de mí" con icono de ubicación
  - Opciones: 5km, 10km, 25km, 50km
  - Loading state mientras obtiene ubicación
- [x] `ProposalsScreen` integrado con `useLocation`

***REMOVED******REMOVED******REMOVED******REMOVED*** B.3 Integración con Chat

- [x] Navegación a chat usa `applicationId` (rtp_id) como `chatId`
- [x] `ProposalDetailScreen`:
  - `handleContactOrganizer()` navega a `/messages/${userApplication.id}`
  - Si no ha postulado, va a lista de mensajes
- [x] `ProposalParticipantsScreen`:
  - `handleContact(applicationId)` navega a `/messages/${applicationId}`
  - Organizer puede chatear con cualquier participante
- [x] Compatible con módulo de mensajes existente (`useChat`, `ChatScreen`)

---

***REMOVED******REMOVED*** 📁 Archivos Creados en PR2

| Archivo                                                    | Propósito                                          |
| ---------------------------------------------------------- | -------------------------------------------------- |
| `src/features/proposals/utils/geo.ts`                      | Utilidades de geolocalización (Haversine, filtros) |
| `src/features/proposals/hooks/useLocation.ts`              | Hook para expo-location con graceful degradation   |
| `src/features/proposals/services/notifications.service.ts` | Notificaciones para cambios de estado              |

---

***REMOVED******REMOVED*** 📁 Archivos Modificados en PR2

| Archivo                          | Cambios                                            |
| -------------------------------- | -------------------------------------------------- |
| `proposals.service.ts`           | Atomicidad, paginación, geo filter, notificaciones |
| `useProposalsList.ts`            | useInfiniteQuery, distanceFilter, userLocation     |
| `FilterChips.tsx`                | Chips de distancia, location toggle                |
| `ProposalsScreen.tsx`            | Infinite scroll, useLocation, distance filter UI   |
| `ProposalDetailScreen.tsx`       | Chat navigation con applicationId                  |
| `ProposalParticipantsScreen.tsx` | Chat navigation para participantes                 |
| `hooks/index.ts`                 | Export useLocation                                 |
| `utils/index.ts`                 | Export geo utilities                               |

---

***REMOVED******REMOVED*** 🏗️ Arquitectura Implementada (PR1 + PR2)

```
┌─────────────────────────────────────────────────────────────┐
│                        SCREENS                              │
│  (ProposalsScreen, ProposalDetailScreen, CreateProposal...)│
│         ↓ infinite scroll    ↓ chat navigation             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         HOOKS                               │
│  useProposalsList (useInfiniteQuery), useProposalDetail,    │
│  useProposalMutations, useCreateProposalMutation,          │
│  useLocation (expo-location)                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       SERVICES                              │
│              ProposalsService                               │
│  - getList(filters, pagination, geoFilter)                  │
│  - getDetail()                                              │
│  - create() [with rollback]                                 │
│  - apply() → notifyNewApplication()                         │
│  - cancelApplication() → notifyApplicationCancelled()       │
│  - acceptApplication() → notifyApplicationAccepted()        │
│  - rejectApplication() → notifyApplicationRejected()        │
│                                                             │
│              NotificationsService                           │
│  - notifyApplicationAccepted/Rejected/Cancelled/New()       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATASOURCES                              │
│  ChallengesDatasource, MatchApplicationsDatasource,         │
│  ReservationsDatasource, CourtsDatasource,                  │
│  NotificationsDatasource                                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE                               │
│  retos, reto_postulaciones, reservas, canchas,             │
│  deportes, notificaciones                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    UTILS (geo.ts)                           │
│  calculateDistance(), filterByDistance(), sortByDistance() │
│  addDistanceToItems(), DISTANCE_FILTER_OPTIONS              │
└─────────────────────────────────────────────────────────────┘
```

---

***REMOVED******REMOVED*** 📐 Schemas Zod Implementados

```typescript
// Crear propuesta
CreateProposalSchema {
  maxPlayers: z.number().min(2).max(20)
  expiresAt: z.string().datetime()
  message?: z.string().max(500)
  reservation: {
    courtId: z.number()
    date: z.string()
    startTime: z.string()
    endTime: z.string()
    pricePerHour: z.number()
  }
}

// Filtros
ProposalFiltersSchema {
  status: z.enum(['all', 'open', 'my_proposals', 'applied'])
  sportId?: z.number()
  hideExpired?: z.boolean()
}

// Aceptar/Rechazar
UpdateApplicationStatusSchema {
  applicationId: z.number()
  status: z.enum(['ACCEPTED', 'REJECTED'])
}
```

---

***REMOVED******REMOVED*** 🔧 ViewModels

***REMOVED******REMOVED******REMOVED*** ProposalListItemVM

- `id`, `status`, `maxPlayers`, `playersConfirmed`, `playersNeeded`
- `expiresAt`, `isExpired`, `isExpiringSoon`
- `date`, `startTime`, `endTime`
- `courtName`, `courtAddress`, `sportName`
- `organizerName`, `organizerAvatar`

***REMOVED******REMOVED******REMOVED*** ProposalVM (detalle completo)

- Todos los campos de ListItemVM más:
- `reservationId`, `description`, `createdAt`, `pricePerHour`
- `location: ProposalLocationVM`
- `sport: { id, name }`
- `organizer: ProposalOrganizerVM`
- `confirmedParticipants`, `pendingParticipants`

***REMOVED******REMOVED******REMOVED*** ProposalParticipantVM

- `id`, `applicationId`, `firstName`, `lastName`
- `profilePicture`, `phone`
- `applicationStatus`, `appliedAt`

---

***REMOVED******REMOVED*** ✨ Reglas de Negocio (`proposalRules.ts`)

| Función                            | Propósito                              |
| ---------------------------------- | -------------------------------------- |
| `isExpired(expiresAt)`             | Verifica si una propuesta expiró       |
| `isExpiringSoon(expiresAt, hours)` | Verifica si expira pronto (default 4h) |
| `canUserApply(...)`                | Verifica si usuario puede postularse   |
| `canAcceptApplication(...)`        | Verifica si organizador puede aceptar  |
| `shouldTransitionToFull(...)`      | Determina si pasar a estado FULL       |
| `getStatusAfterAccept(...)`        | Calcula nuevo status tras aceptar      |
| `canUpdateChallengeStatus(...)`    | Valida transición de estados           |
| `calculateAvailableSlots(...)`     | Calcula cupos disponibles              |
| `calculateDefaultExpiration(...)`  | Expira 24h antes del partido           |

---

***REMOVED******REMOVED*** 🧪 Validación

```powershell
***REMOVED*** Verificar módulo proposals sin errores
npx tsc --noEmit 2>&1 | Select-String -Pattern "proposals"
***REMOVED*** Resultado: Sin errores en módulo proposals ✅

***REMOVED*** Errores restantes son del módulo courts (fuera del alcance)
npx tsc --noEmit 2>&1 | Measure-Object -Line
***REMOVED*** ~20 errores en courts module (preexistentes)
```

---

***REMOVED******REMOVED*** 📝 Notas Importantes

1. **No se incluyeron los errores del módulo courts** - Son preexistentes y están fuera del alcance de esta tarea.

2. **Creación atómica (PR2)** - `ProposalsService.create()` ahora incluye rollback automático si falla la creación de la reserva.

3. **Autenticación** - Los hooks reciben `currentUserId` desde `useAuthStore`. Si el usuario no está autenticado, las queries se deshabilitan.

4. **Filtros** - El filtro `hideExpired: true` por defecto oculta propuestas expiradas en la lista.

5. **Formato inferido** - `skillLevel` y `format` fueron eliminados del formulario. El formato se infiere de `maxPlayers` solo para display.

6. **expo-location (PR2)** - El hook `useLocation` usa importación condicional. Si expo-location no está instalado, las funciones de geo están deshabilitadas pero no crashean la app. Para habilitar, ejecutar: `npx expo install expo-location`

7. **Notificaciones (PR2)** - Las notificaciones se crean en la tabla `notificaciones` usando el datasource existente. Para push notifications reales, se necesita integración adicional con expo-notifications y un servicio de push.

8. **Chat (PR2)** - La navegación al chat usa `applicationId` (rtp_id) como identificador del chat, compatible con el módulo de mensajes existente.

---

***REMOVED******REMOVED*** 🚀 Siguientes Pasos (Prioridad Media/Baja)

- [x] ~~Implementar paginación en `getList()`~~ ✅ PR2
- [x] ~~Implementar notificaciones push cuando cambia estado de postulación~~ ✅ PR2
- [x] ~~Agregar geolocalización para filtrar por distancia~~ ✅ PR2
- [x] ~~Implementar chat entre organizador y postulantes~~ ✅ PR2
- [ ] Agregar tests unitarios para `proposalRules.ts` y `geo.ts`
- [ ] Integrar expo-notifications para push notifications reales
- [ ] Añadir indicador de distancia en ProposalCard cuando geo está activo

---

***REMOVED******REMOVED*** 📦 Dependencias Opcionales

Para habilitar todas las funcionalidades de PR2:

```bash
***REMOVED*** Geolocalización
npx expo install expo-location

***REMOVED*** Push notifications (futuro)
npx expo install expo-notifications
```

---

**✅ PR1 + PR2 Completado - Módulo de propuestas con Supabase, paginación, geo, notificaciones y chat**
