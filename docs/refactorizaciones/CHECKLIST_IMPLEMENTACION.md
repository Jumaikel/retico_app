***REMOVED*** Checklist de Refactorizaciones — Lado Jugador

***REMOVED******REMOVED*** ✅ Completado

***REMOVED******REMOVED******REMOVED*** 1. Rediseño de ScreenHeader (Estilo Instagram)
- [x] `src/components/ui/ScreenHeader.tsx` — Rediseño completo: título centrado, 56px, hairline border, sombra xs, props `rightIcon`/`onRightPress`

***REMOVED******REMOVED******REMOVED*** 2. Skeleton Loaders
- [x] `src/components/ui/SkeletonLoaders.tsx` — Nuevo archivo con: `NotificationSkeleton`, `CourtDetailSkeleton`, `ListSkeleton`, `ReservationSkeleton`
- [x] `src/components/ui/index.ts` — Barrel exports actualizados

***REMOVED******REMOVED******REMOVED*** 3. Migración HeaderBar → ScreenHeader (18 pantallas)

***REMOVED******REMOVED******REMOVED******REMOVED*** Pantallas de app/
| Pantalla | Archivo | Estado |
|----------|---------|--------|
| Notificaciones | `app/(app)/notifications/index.tsx` | ✅ Rediseño completo con skeleton + EmptyState |
| Detalle de cancha | `app/courts/[courtId]/index.tsx` | ✅ |
| Detalle de propuesta | `app/(app)/(player-tabs)/proposals/[id].tsx` | ✅ rightIcon + onRightPress |
| Participantes propuesta | `app/(app)/(player-tabs)/proposals/[id]/participants.tsx` | ✅ |
| Filtros nueva reserva | `app/new-reservation/filters.tsx` | ✅ |
| Canchas nueva reserva | `app/new-reservation/courts.tsx` | ✅ |
| Confirmar nueva reserva | `app/new-reservation/confirm.tsx` | ✅ + Bug fix: título "Retos" → "Confirmar reserva" |
| Selección de plan | `app/plans/select.tsx` | ✅ |
| Términos legales | `app/legal/terms.tsx` | ✅ |
| Política de privacidad | `app/legal/privacy-policy.tsx` | ✅ |
| Seguridad | `app/(app)/security/index.tsx` | ✅ |
| Perfil jugador | `app/(app)/profile/player_profile.tsx` | ✅ |
| Perfil admin | `app/(app)/profile/admin_profile.tsx` | ✅ |
| Privacidad | `app/(app)/privacy/index.tsx` | ✅ |
| Ayuda y soporte | `app/(app)/help-support/index.tsx` | ✅ |
| Favoritos | `app/(app)/favorites/index.tsx` | ✅ |

***REMOVED******REMOVED******REMOVED******REMOVED*** Pantallas placeholder (sin header previo)
| Pantalla | Archivo | Estado |
|----------|---------|--------|
| Configuración | `app/(app)/settings/index.tsx` | ✅ Agregado ScreenHeader + tema |
| Paywall | `app/(app)/paywall/index.tsx` | ✅ Agregado ScreenHeader + tema |
| Soporte | `app/(app)/support/index.tsx` | ✅ Agregado ScreenHeader + tema + estilos con theme |

***REMOVED******REMOVED******REMOVED*** 4. Migración headers inline (ArrowLeft) → ScreenHeader (7 pantallas reservas)

| Pantalla | Archivo | Estado |
|----------|---------|--------|
| Seleccionar cancha | `src/features/reservations/screens/SelectCourtScreen.tsx` | ✅ + SafeAreaView |
| Seleccionar fecha | `src/features/reservations/screens/SelectDateScreen.tsx` | ✅ + SafeAreaView + header agregado (no tenía) |
| Seleccionar horario | `src/features/reservations/screens/SelectTimeScreen.tsx` | ✅ + SafeAreaView |
| Oponente | `src/features/reservations/screens/OpponentScreen.tsx` | ✅ |
| Confirmar reserva | `src/features/reservations/screens/ConfirmReservationScreen.tsx` | ✅ |
| Detalle reservación | `src/features/reservations/screens/ReservationDetailScreen.tsx` | ✅ + rightIcon Share2 + SafeAreaView |
| Editar reserva | `src/features/reservations/screens/EditReservationScreen.tsx` | ✅ |

***REMOVED******REMOVED******REMOVED*** 5. Loading States con Skeletons
| Pantalla | Cambio | Estado |
|----------|--------|--------|
| Notificaciones | ActivityIndicator → NotificationSkeleton | ✅ |
| Detalle de cancha | ActivityIndicator → CourtDetailSkeleton + ScreenHeader | ✅ |
| Canchas favoritas | ActivityIndicator → ListSkeleton + EmptyState | ✅ |
| Reservaciones jugador | ActivityIndicator → ReservationSkeleton | ✅ |

***REMOVED******REMOVED******REMOVED*** 6. Bug Fixes
- [x] `app/new-reservation/confirm.tsx` — Título incorrecto "Retos" cambiado a "Confirmar reserva"
- [x] `app/(app)/favorites/index.tsx` — Import `Stack` no utilizado removido
- [x] `app/(app)/support/index.tsx` — Estilos inline (magic numbers) reemplazados por theme

---

***REMOVED******REMOVED*** ✅ Completado (Sesión 2)

***REMOVED******REMOVED******REMOVED*** 7. Corrección de ~60 Errores TypeScript Pre-existentes
Todos los errores TypeScript del proyecto han sido corregidos. `npx tsc --noEmit` = **0 errores**.

| Área | Archivos corregidos | Errores |
|------|---------------------|---------|
| Header title prop | `Header.tsx` | ~16 |
| BookingStatus/BookingEvent types | `reservations/types/index.ts`, `booking.ts`, `usePlayerBookings.ts`, `CalendarView.tsx`, `DayView.tsx` | ~20 |
| Challenges service (Map types, MatchStatus, filters) | `challenges.service.ts` | ~10 |
| ChallengeFilters (string vs number) | `ChallengeFilters.tsx`, `useAdminChallengesFeed.ts`, `useChallengesFeed.ts` | ~6 |
| AdsProvider (typeof, implicit any) | `AdsProvider.tsx` | 2 |
| Notifications (implicit any, missing props) | `useNotificationsRealtime.ts`, `notificationHandler.ts`, `useNotificationRouting.ts` | 5 |
| Plans service (undefined guards) | `plans.service.ts` | 4 |
| Courts (verified type, YesNo enum) | `courts/types/index.ts`, `CourtService.ts` | 2 |
| Messages (ChatReservationInfo export) | `messages/types/index.ts` | 1 |
| Reservations (duplicate export) | `reservations/index.ts` | 1 |
| Moderation (missing module) | `moderation.ts` | 1 |
| textModeration (expo-asset types) | `textModeration.ts` | 1 |
| Proposals service (null status) | `proposals.service.ts` | 1 |

***REMOVED******REMOVED******REMOVED*** 8. Empty States Unificados
- [x] `EmptyState` mejorado en `src/components/ui/EmptyState.tsx` — Ahora soporta:
  - `iconElement` para iconos custom (Lucide, etc.)
  - `actionLabel` + `onAction` para botón de acción
  - `compact` mode para secciones internas
  - `children` slot para contenido personalizado
  - Icono con fondo circular estilo Instagram
- [x] `PlayerReservationsScreen` — error + empty → EmptyState con icono y acción
- [x] `AdminCourtsScreen` — emoji + botón inline → EmptyState con acción "Crear cancha"
- [x] `AvailableCourtsScreen` — texto + Button → EmptyState con acción "Modificar Filtros"
- [x] `EmptyInboxState` — componente custom → usa EmptyState unificado con iconElement (Lucide)
- [x] `MessageList` — inline empty → EmptyState
- [x] `BookingsComponents` — EmptyBookingsState inline Card → EmptyState con compact mode
- [x] `ListTab` (MapExplorer) — inline text → EmptyState

***REMOVED******REMOVED******REMOVED*** 9. Cards Unificados
- [x] `Card` mejorado en `src/components/ui/Card.tsx` — Ahora soporta:
  - `variant`: `"default"` | `"outlined"` | `"elevated"` (+ `elevated` prop deprecado, backwards compat)
  - `onPress` — Convierte automáticamente en `Pressable` con efecto pressed
  - `padding`: `"none"` | `"sm"` | `"md"` | `"lg"`
- [x] 90%+ de cards ya usan `<Card>` — refactorización orientada a mejoras del componente base
- [x] 3 "outliers" revisados: son secciones de contenido (OrganizerCard, LocationCard) o branded (ChallengeContextCard), no ameritan migración forzada

***REMOVED******REMOVED******REMOVED*** 10. BottomSheet / Modals
- [x] Nuevo componente `src/components/ui/BottomSheet.tsx` creado — Soporta:
  - `title` con header centrado estilo Instagram
  - `showHandle` — indicador de arrastre
  - `showClose` — botón X
  - `scrollable` — contenido scrollable
  - `maxHeightRatio` — altura máxima configurable
  - `headerRight` — elemento personalizado en header
  - Backdrop press para cerrar
  - `KeyboardAvoidingView` para formularios

***REMOVED******REMOVED******REMOVED*** 11. Loading States + Home Skeletons
- [x] `MapExplorerSkeleton` agregado a `SkeletonLoaders.tsx` — search bar + toggles + filtros + mapa placeholder + court cards
- [x] `DashboardSkeleton` agregado a `SkeletonLoaders.tsx` — stats row + toggle + date nav + calendar slots
- [x] `ListTab` (player home) — ActivityIndicator → `ListSkeleton`
- [x] Admin dashboard — `LoadingState` spinner → `DashboardSkeleton`

---

***REMOVED******REMOVED*** 🔜 Pendiente (Próximas iteraciones)

***REMOVED******REMOVED******REMOVED*** Lado Admin
1. **Headers admin** — Migrar pantallas admin que usan `HeaderBar` importado de `AdminProfileComponents.tsx`
2. **Dashboard loading** — Skeleton loaders para reportes, lista de canchas admin
3. **Modales admin** — Estandarizar modales de confirmación/acción (aceptar/rechazar reserva, etc.)

***REMOVED******REMOVED******REMOVED*** General
1. **Eliminar HeaderBar** — Una vez todas las pantallas de admin migren, eliminar el componente `HeaderBar` de `AdminProfileComponents.tsx`
2. **Tema oscuro** — El ScreenHeader y SkeletonLoaders usan `colors.light.*` directamente; preparar para dark mode
3. **Migrar más empty states inline** — Quedan ~10 pantallas con empty states custom (ProposalParticipants, SelectCourtScreen, SelectTimeScreen, SupportScreen, comments, etc.) que podrían migrar a EmptyState
4. **Migrar modales inline a BottomSheet** — ReservationDetailScreen, ProposalParticipantsScreen, ChatScreen

---

***REMOVED******REMOVED*** Notas
- El **Header principal** (logo + foto de perfil) NO fue modificado — se mantiene en `src/components/layout/Header/Header.tsx`
- Las pantallas de **tabs raíz** (home, retos, mensajes, reservas) siguen usando el Header principal
- **0 errores TypeScript nuevos** introducidos por esta refactorización
- Todas las pantallas mantienen su funcionalidad original intacta
