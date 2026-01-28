***REMOVED*** Implementación de Pantalla de Reservas para Jugadores

***REMOVED******REMOVED*** Resumen de Cambios

Se ha recreado completamente la pantalla de reservas del jugador (`player-tabs/reservations.tsx`) siguiendo la misma estructura y diseño de la pantalla de administrador, pero con las acciones específicas para jugadores.

***REMOVED******REMOVED*** Archivos Creados

***REMOVED******REMOVED******REMOVED*** 1. `usePlayerBookings.ts`
Hook personalizado para gestionar las reservas del jugador:
- **Ubicación**: `src/features/reservations/hooks/usePlayerBookings.ts`
- **Funcionalidad**:
  - Carga las reservas del usuario logueado (booker)
  - Transforma los datos al formato `Booking` para reutilizar componentes
  - Proporciona función para cancelar reservas
  - Maneja estados de carga y errores
  - Refresco de datos

***REMOVED******REMOVED******REMOVED*** 2. `PlayerBookingsScreen.tsx`
Pantalla principal de reservas para jugadores:
- **Ubicación**: `src/features/reservations/screens/PlayerBookingsScreen.tsx`
- **Características**:
  - Botón de mostrar/ocultar filtros
  - Estadísticas de reservas (pendientes, aceptadas, completadas)
  - Panel de filtros (estado, deporte, fecha, cancha, necesita rival)
  - Lista de reservas con acción de cancelar
  - Pull-to-refresh
  - Estado vacío

***REMOVED******REMOVED*** Archivos Modificados

***REMOVED******REMOVED******REMOVED*** 1. `BookingsComponents.tsx`
Componentes reutilizables para admin y player:
- **Cambios**:
  - Agregado prop `userType` ("admin" | "player") a `BookingCard` y `BookingsList`
  - Agregado prop `onCancel` para manejar cancelaciones
  - Lógica condicional para mostrar botones según tipo de usuario:
    - Admin: Aceptar/Rechazar (solo para pendientes)
    - Player: Cancelar (para pendientes y aceptadas)
  - Agregados estilos para botón de cancelar
  - Los filtros se ocultan automáticamente al seleccionar uno

***REMOVED******REMOVED******REMOVED*** 2. `reservations.tsx` (player-tabs)
Ruta del jugador completamente rediseñada:
- **Ubicación**: `app/(app)/(player-tabs)/reservations.tsx`
- **Cambios**:
  - Eliminada dependencia de `PlayerReservationsScreen` antigua
  - Usa `PlayerBookingsScreen` nueva
  - Integrado con `usePlayerBookings` hook
  - Manejo de estados de carga, error y refresco
  - Soporte para parámetros de navegación iniciales (courtId, date, time)

***REMOVED******REMOVED******REMOVED*** 3. `AdminBookingsScreen.tsx`
Actualizada para especificar tipo de usuario:
- Agregado prop `userType="admin"` a `BookingsList`

***REMOVED******REMOVED******REMOVED*** 4. `index.ts` (reservations feature)
Actualizado exports:
- Exportado `PlayerBookingsScreen` como default export
- Exportado hook `usePlayerBookings`

***REMOVED******REMOVED*** Componentes Reutilizados

Los siguientes componentes se reutilizan entre admin y player:

1. **`BookingsStatsRow`**: Muestra estadísticas de reservas
2. **`BookingsFiltersPanel`**: Panel de filtros completo
3. **`BookingCard`**: Card individual de reserva (ahora con acciones dinámicas)
4. **`BookingsList`**: Lista de cards de reservas
5. **`EmptyBookingsState`**: Estado vacío cuando no hay reservas
6. **`useBookingsFilters`**: Hook para filtrar reservas

***REMOVED******REMOVED*** Funcionalidades Implementadas

***REMOVED******REMOVED******REMOVED*** Para Jugadores:
- ✅ Ver todas sus reservas
- ✅ Filtrar por estado, deporte, fecha, cancha, necesita rival
- ✅ Ver estadísticas de reservas
- ✅ Cancelar reservas (pendientes y aceptadas)
- ✅ Pull-to-refresh
- ✅ Abrir detalle de reserva
- ✅ Auto-ocultar filtros al seleccionar

***REMOVED******REMOVED******REMOVED*** Diferencias con Admin:
- **Admin**: Puede Aceptar/Rechazar reservas pendientes
- **Player**: Puede Cancelar reservas pendientes o aceptadas
- Ambos ven las mismas estadísticas y tienen los mismos filtros

***REMOVED******REMOVED*** Estructura de Datos

Ambas pantallas usan el mismo tipo `Booking`:
```typescript
type Booking = {
  id: string;
  courtId?: number;
  courtName: string;
  sport: string;
  status: ReservationStatus;
  date: string;
  time: string;
  price: number;
  needsRival?: boolean;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  rating?: number;
  totalBookings?: number;
};
```

***REMOVED******REMOVED*** Estados de Reserva Soportados

- `PENDIENTE` (PENDING)
- `ACEPTADA` (ACCEPTED)
- `RECHAZADA` (REJECTED)
- `CANCELADA` (CANCELLED)
- `NO_PRESENTE` (NO_SHOW)
- `PAGADA` (PAID)

***REMOVED******REMOVED*** Acciones por Estado y Usuario

| Estado | Admin puede | Player puede |
|--------|-------------|--------------|
| Pendiente | Aceptar, Rechazar | Cancelar |
| Aceptada | - | Cancelar |
| Rechazada | - | - |
| Cancelada | - | - |
| No Presente | - | - |
| Pagada | - | - |

***REMOVED******REMOVED*** Mejoras Implementadas

1. **Componentes Reutilizables**: Los componentes ahora son flexibles y funcionan tanto para admin como player
2. **Código DRY**: Se eliminó duplicación de código entre pantallas
3. **Consistencia UI**: Ambas pantallas tienen la misma interfaz y comportamiento
4. **Mantenibilidad**: Cambios en componentes compartidos benefician a ambas pantallas
5. **Auto-ocultar filtros**: Mejor UX al ocultar filtros automáticamente después de seleccionar
